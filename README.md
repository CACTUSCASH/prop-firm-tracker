# prop-firm-tracker

A dashboard for prop-firm traders (FTMO, TopOne, MyForexFunds, The 5%ers, etc.) to log trades, track drawdown, and monitor progress toward the profit target — with the **real evaluation rules baked in** for each firm.

**Live demo:** _(deploy on Vercel)_
**Author:** [Sa'ood Williams](https://github.com/CACTUSCASH) · funded FTMO trader · available for contract

---

## What it does

For every trade you log, the tracker recomputes:

- **Current balance and P&L%** against the phase's profit target
- **Peak-to-trough drawdown** with a visual limit line on the equity curve
- **Worst single-day P&L** against the phase's daily loss cap
- **Days traded** vs. the phase's minimum-days requirement
- **Live status**: on track / target hit / failed on daily / failed on drawdown / waiting on min days

Switch between firms (FTMO, TopOne, MyForexFunds Rapid, The 5%ers) and the rules update — profit targets, daily-loss limits, drawdown limits, and minimum trading days are all pulled from `lib/firms.ts`, sourced from each firm's public rulebook.

## Why this exists

I've been a funded FTMO trader for over three years. Every prop-firm dashboard I've used misses at least one of: peak-to-trough drawdown that matches how the firm actually calculates it, per-firm rule differences, or a fast trade-entry flow that doesn't require clicking through six menus. This is the version I wish existed.

## Stack

- Next.js 15 App Router + TypeScript
- Recharts for the equity curve with drawdown-limit reference line
- Tailwind for the UI
- All state is client-side (no accounts, no server, no data collection) — trades live in browser memory for the MVP; wiring Prisma + SQLite for persistence is a 30-min add

## Firm coverage (current)

| Firm                       | Phase count | Rules loaded            |
|----------------------------|-------------|--------------------------|
| FTMO                       | 3           | Challenge · Verification · Funded |
| TopOne Trader              | 3           | Step 1 · Step 2 · Funded |
| MyForexFunds Rapid         | 2           | Rapid Challenge · Funded |
| The 5%ers Hyper Growth     | 3           | Level 1 · Level 2 · Funded |

Adding a firm is a single object push into `FIRMS[]` in `lib/firms.ts`.

## Dev

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The dashboard loads a 12-trade demo challenge so you can see the components render immediately.

## Licence

MIT.

---

Built by [Sa'ood Williams](https://github.com/CACTUSCASH) — funded FTMO trader and full-stack engineer. Available for contract engagements at 20 hrs/week. If you're a prop firm and want a white-label version of this for your traders, get in touch.
