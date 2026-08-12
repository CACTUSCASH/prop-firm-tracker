"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import type { Challenge } from "@/lib/store";

export default function EquityChart({ challenge, ddLimit }: { challenge: Challenge; ddLimit: number }) {
  // Build daily equity curve
  const byDay = new Map<string, number>();
  const sorted = [...challenge.trades].sort((a, b) => a.date.localeCompare(b.date));
  for (const t of sorted) byDay.set(t.date, (byDay.get(t.date) || 0) + t.pnl);

  let bal = challenge.accountSize;
  const data = [{ date: challenge.startedAt, balance: bal }];
  for (const [date, pnl] of byDay) {
    bal += pnl;
    data.push({ date, balance: bal });
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="date" stroke="#64748b" fontSize={10} />
          <YAxis
            stroke="#64748b"
            fontSize={10}
            domain={["dataMin - 500", "dataMax + 500"]}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            contentStyle={{ background: "#0A0A0A", border: "1px solid #22C55E33", borderRadius: 8 }}
            labelStyle={{ color: "#94a3b8" }}
            formatter={(v: number) => [`$${v.toLocaleString()}`, "Balance"]}
          />
          <ReferenceLine y={challenge.accountSize} stroke="#64748b" strokeDasharray="4 4" label={{ value: "Start", fill: "#64748b", fontSize: 10 }} />
          <ReferenceLine y={challenge.accountSize * (1 - ddLimit / 100)} stroke="#EF4444" strokeDasharray="4 4" label={{ value: "DD limit", fill: "#EF4444", fontSize: 10 }} />
          <Line type="monotone" dataKey="balance" stroke="#22C55E" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
