"use client";

import { useMemo, useState } from "react";
import { FIRMS } from "@/lib/firms";
import { computeMetrics, DEMO_CHALLENGE, type Challenge, type Trade } from "@/lib/store";
import EquityChart from "@/components/EquityChart";
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, Clock, Target } from "lucide-react";

export default function Home() {
  const [challenge, setChallenge] = useState<Challenge>(DEMO_CHALLENGE);
  const [newTrade, setNewTrade] = useState<Partial<Trade>>({
    date: new Date().toISOString().slice(0, 10),
    symbol: "US30",
    pnl: 0,
  });

  const rule = FIRMS.find((f) => f.id === challenge.firmId)!;
  const phase = rule.phases[challenge.phaseIndex];
  const metrics = useMemo(() => computeMetrics(challenge, rule), [challenge, rule]);

  function addTrade(e: React.FormEvent) {
    e.preventDefault();
    if (!newTrade.date || !newTrade.symbol || newTrade.pnl === undefined) return;
    setChallenge({
      ...challenge,
      trades: [
        ...challenge.trades,
        {
          id: Math.random().toString(36).slice(2),
          date: newTrade.date,
          symbol: newTrade.symbol,
          pnl: Number(newTrade.pnl),
          note: newTrade.note,
        },
      ],
    });
    setNewTrade({ date: new Date().toISOString().slice(0, 10), symbol: "US30", pnl: 0 });
  }

  function switchFirm(firmId: string) {
    setChallenge({ ...challenge, firmId, phaseIndex: 0 });
  }

  const statusChip = {
    on_track: { color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30", label: "On track", Icon: TrendingUp },
    target_hit: { color: "text-emerald-400 bg-emerald-500/20 border-emerald-500/50", label: "Target hit", Icon: CheckCircle2 },
    failed_daily: { color: "text-red-400 bg-red-500/10 border-red-500/30", label: "Failed — daily loss", Icon: AlertTriangle },
    failed_drawdown: { color: "text-red-400 bg-red-500/10 border-red-500/30", label: "Failed — drawdown", Icon: AlertTriangle },
    waiting_min_days: { color: "text-amber-400 bg-amber-500/10 border-amber-500/30", label: "Waiting on min days", Icon: Clock },
  }[metrics.status];

  const Chip = statusChip.Icon;

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
      <header className="flex items-baseline justify-between mb-8">
        <div>
          <p className="uppercase tracking-[0.3em] text-xs text-emerald-400 mb-1">Prop firm tracker</p>
          <h1 className="text-3xl md:text-4xl font-bold">{rule.name} · {phase.name}</h1>
        </div>
        <select
          value={challenge.firmId}
          onChange={(e) => switchFirm(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm"
        >
          {FIRMS.map((f) => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
      </header>

      {/* Status banner */}
      <div className={`mb-8 rounded-2xl p-5 border ${statusChip.color} flex items-center gap-4`}>
        <Chip size={24} />
        <div>
          <p className="font-bold">{statusChip.label}</p>
          {metrics.reason && <p className="text-sm opacity-80">{metrics.reason}</p>}
        </div>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Kpi label="Balance" value={`$${metrics.currentBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} sub={`${metrics.pnlTotal >= 0 ? "+" : ""}${metrics.pnlPct.toFixed(2)}%`} accent={metrics.pnlTotal >= 0 ? "green" : "red"} />
        <Kpi label={`Target (${phase.targetPct}%)`} value={`${Math.min(100, metrics.targetProgressPct).toFixed(0)}%`} sub={`$${(challenge.accountSize * phase.targetPct / 100).toLocaleString()}`} accent="green" />
        <Kpi label={`Max drawdown (${phase.maxTotalDrawdownPct}%)`} value={`${metrics.maxDrawdownPct.toFixed(2)}%`} sub={`$${metrics.maxDrawdown.toLocaleString(undefined, { maximumFractionDigits: 0 })} peak-to-trough`} accent={metrics.maxDrawdownPct > phase.maxTotalDrawdownPct * 0.7 ? "amber" : "gray"} />
        <Kpi label={`Worst day (${phase.maxDailyLossPct}% cap)`} value={`${metrics.worstDayPct.toFixed(2)}%`} sub={`$${metrics.worstDayPnl.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} accent={Math.abs(metrics.worstDayPct) > phase.maxDailyLossPct * 0.7 ? "amber" : "gray"} />
      </div>

      {/* Equity chart */}
      <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Target size={16} className="text-emerald-400" />
          <h2 className="text-sm uppercase tracking-widest text-white/70">Equity curve</h2>
        </div>
        <EquityChart challenge={challenge} ddLimit={phase.maxTotalDrawdownPct} />
      </section>

      {/* Add trade + trade log */}
      <div className="grid md:grid-cols-2 gap-6">
        <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
          <h2 className="text-sm uppercase tracking-widest text-white/70 mb-4">Log a trade</h2>
          <form onSubmit={addTrade} className="space-y-3">
            <label className="block">
              <span className="text-xs text-white/60">Date</span>
              <input type="date" value={newTrade.date || ""} onChange={(e) => setNewTrade({ ...newTrade, date: e.target.value })}
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="text-xs text-white/60">Symbol</span>
              <input type="text" value={newTrade.symbol || ""} onChange={(e) => setNewTrade({ ...newTrade, symbol: e.target.value })}
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="text-xs text-white/60">P&L ($)</span>
              <input type="number" value={newTrade.pnl ?? 0} onChange={(e) => setNewTrade({ ...newTrade, pnl: parseFloat(e.target.value) })}
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm" />
            </label>
            <label className="block">
              <span className="text-xs text-white/60">Note (optional)</span>
              <input type="text" value={newTrade.note || ""} onChange={(e) => setNewTrade({ ...newTrade, note: e.target.value })}
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm" />
            </label>
            <button className="w-full mt-2 bg-emerald-500 text-black font-semibold rounded-lg py-2.5 hover:bg-emerald-400 transition">
              + Add trade
            </button>
          </form>
        </section>

        <section className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
          <h2 className="text-sm uppercase tracking-widest text-white/70 mb-4">Trade log</h2>
          <div className="max-h-96 overflow-y-auto divide-y divide-white/5">
            {[...challenge.trades].reverse().map((t) => (
              <div key={t.id} className="py-2 flex items-baseline gap-3 text-sm">
                <span className="text-white/40 text-xs w-20 shrink-0">{t.date}</span>
                <span className="w-16 shrink-0 font-mono text-white/70">{t.symbol}</span>
                <span className={`w-20 shrink-0 tabular-nums text-right ${t.pnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                  {t.pnl >= 0 ? "+" : ""}${t.pnl.toLocaleString()}
                </span>
                {t.note && <span className="text-white/50 text-xs truncate">— {t.note}</span>}
              </div>
            ))}
          </div>
        </section>
      </div>

      <footer className="mt-16 text-center text-xs text-white/40">
        Built by <a href="https://github.com/CACTUSCASH" className="text-emerald-400 hover:text-emerald-300">Sa&apos;ood Williams</a> · Next.js 15 · MIT · No accounts, no data collection — trades live in browser memory only
      </footer>
    </main>
  );
}

function Kpi({ label, value, sub, accent }: { label: string; value: string; sub: string; accent: "green" | "red" | "amber" | "gray" }) {
  const accentColor = { green: "text-emerald-400", red: "text-red-400", amber: "text-amber-400", gray: "text-white/60" }[accent];
  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
      <p className="text-[10px] uppercase tracking-widest text-white/50 mb-2">{label}</p>
      <p className="text-2xl font-bold tabular-nums mb-1">{value}</p>
      <p className={`text-xs ${accentColor}`}>{sub}</p>
    </div>
  );
}
