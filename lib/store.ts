export type Trade = {
  id: string;
  date: string;      // ISO date (day granularity)
  symbol: string;
  pnl: number;       // in $ (can be negative)
  note?: string;
};

export type Challenge = {
  firmId: string;
  phaseIndex: number;
  accountSize: number;      // starting balance in $
  startedAt: string;        // ISO date
  trades: Trade[];
};

// Simple demo seed so the empty-state has something to render
export const DEMO_CHALLENGE: Challenge = {
  firmId: "ftmo",
  phaseIndex: 0,
  accountSize: 100000,
  startedAt: new Date(Date.now() - 12 * 86400000).toISOString().slice(0, 10),
  trades: [
    { id: "1",  date: dateNDaysAgo(11), symbol: "US30",   pnl: 850,   note: "London open range break" },
    { id: "2",  date: dateNDaysAgo(11), symbol: "XAUUSD", pnl: -320 },
    { id: "3",  date: dateNDaysAgo(10), symbol: "US30",   pnl: 1240,  note: "News spike, held bias" },
    { id: "4",  date: dateNDaysAgo(9),  symbol: "US30",   pnl: -580 },
    { id: "5",  date: dateNDaysAgo(8),  symbol: "XAUUSD", pnl: 940 },
    { id: "6",  date: dateNDaysAgo(7),  symbol: "US30",   pnl: 720 },
    { id: "7",  date: dateNDaysAgo(6),  symbol: "US30",   pnl: 1500 },
    { id: "8",  date: dateNDaysAgo(5),  symbol: "XAUUSD", pnl: -410 },
    { id: "9",  date: dateNDaysAgo(4),  symbol: "US30",   pnl: 640 },
    { id: "10", date: dateNDaysAgo(3),  symbol: "US30",   pnl: 1120 },
    { id: "11", date: dateNDaysAgo(2),  symbol: "XAUUSD", pnl: 380 },
    { id: "12", date: dateNDaysAgo(1),  symbol: "US30",   pnl: 950,   note: "Held into NY close" },
  ],
};

function dateNDaysAgo(n: number) {
  return new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
}

// ─── Derived metrics ─────────────────────────────────────
export type Metrics = {
  currentBalance: number;
  pnlTotal: number;
  pnlPct: number;
  peakBalance: number;
  maxDrawdown: number;
  maxDrawdownPct: number;
  worstDayPnl: number;
  worstDayPct: number;
  daysTraded: number;
  targetProgressPct: number; // 0–100 toward profit target
  status: "on_track" | "target_hit" | "failed_daily" | "failed_drawdown" | "waiting_min_days";
  reason?: string;
};

export function computeMetrics(challenge: Challenge, rule: import("./firms").FirmRule): Metrics {
  const phase = rule.phases[challenge.phaseIndex];
  const initial = challenge.accountSize;

  // Group trades by day
  const byDay = new Map<string, number>();
  const sorted = [...challenge.trades].sort((a, b) => a.date.localeCompare(b.date));
  for (const t of sorted) byDay.set(t.date, (byDay.get(t.date) || 0) + t.pnl);

  // Walk equity curve
  let bal = initial;
  let peak = initial;
  let maxDD = 0;
  let worstDayPnl = 0;
  const daysTraded = byDay.size;

  for (const [, dayPnl] of byDay) {
    bal += dayPnl;
    if (bal > peak) peak = bal;
    const dd = peak - bal;
    if (dd > maxDD) maxDD = dd;
    if (dayPnl < worstDayPnl) worstDayPnl = dayPnl;
  }

  const pnlTotal = bal - initial;
  const pnlPct = (pnlTotal / initial) * 100;
  const maxDrawdownPct = (maxDD / initial) * 100;
  const worstDayPct = (worstDayPnl / initial) * 100;
  const targetProgressPct = phase.targetPct > 0 ? Math.max(0, (pnlPct / phase.targetPct) * 100) : 0;

  // Determine status
  let status: Metrics["status"] = "on_track";
  let reason: string | undefined;

  if (Math.abs(worstDayPct) > phase.maxDailyLossPct) {
    status = "failed_daily";
    reason = `Worst day was ${worstDayPct.toFixed(2)}% — limit is ${phase.maxDailyLossPct}%.`;
  } else if (maxDrawdownPct > phase.maxTotalDrawdownPct) {
    status = "failed_drawdown";
    reason = `Peak-to-trough drawdown ${maxDrawdownPct.toFixed(2)}% — limit is ${phase.maxTotalDrawdownPct}%.`;
  } else if (phase.targetPct > 0 && pnlPct >= phase.targetPct) {
    if (phase.minTradingDays && daysTraded < phase.minTradingDays) {
      status = "waiting_min_days";
      reason = `Target hit but need ${phase.minTradingDays} min trading days (${daysTraded} so far).`;
    } else {
      status = "target_hit";
      reason = `Profit target ${phase.targetPct}% reached — ready to advance.`;
    }
  }

  return {
    currentBalance: bal,
    pnlTotal,
    pnlPct,
    peakBalance: peak,
    maxDrawdown: maxDD,
    maxDrawdownPct,
    worstDayPnl,
    worstDayPct,
    daysTraded,
    targetProgressPct,
    status,
    reason,
  };
}
