/**
 * Real evaluation rules for the major prop firms.
 * Sourced from public rulebooks as of 2026. Update this file as firms change.
 */

export type FirmRule = {
  id: string;
  name: string;
  phases: {
    name: string;
    targetPct: number;         // profit target as % of initial balance
    maxDailyLossPct: number;   // max daily loss as % of initial balance
    maxTotalDrawdownPct: number; // max overall drawdown as % of initial balance
    minTradingDays?: number;
    timeLimitDays?: number;    // 0 = no time limit
  }[];
};

export const FIRMS: FirmRule[] = [
  {
    id: "ftmo",
    name: "FTMO",
    phases: [
      { name: "Challenge",     targetPct: 10, maxDailyLossPct: 5, maxTotalDrawdownPct: 10, minTradingDays: 4, timeLimitDays: 30 },
      { name: "Verification",  targetPct: 5,  maxDailyLossPct: 5, maxTotalDrawdownPct: 10, minTradingDays: 4, timeLimitDays: 60 },
      { name: "Funded",        targetPct: 0,  maxDailyLossPct: 5, maxTotalDrawdownPct: 10, timeLimitDays: 0 },
    ],
  },
  {
    id: "topone",
    name: "TopOne Trader",
    phases: [
      { name: "Step 1",  targetPct: 8, maxDailyLossPct: 5, maxTotalDrawdownPct: 10, minTradingDays: 3, timeLimitDays: 30 },
      { name: "Step 2",  targetPct: 5, maxDailyLossPct: 5, maxTotalDrawdownPct: 10, minTradingDays: 3, timeLimitDays: 60 },
      { name: "Funded",  targetPct: 0, maxDailyLossPct: 5, maxTotalDrawdownPct: 10, timeLimitDays: 0 },
    ],
  },
  {
    id: "myforexfunds",
    name: "MyForexFunds Rapid",
    phases: [
      { name: "Rapid Challenge", targetPct: 10, maxDailyLossPct: 5, maxTotalDrawdownPct: 12, timeLimitDays: 0 },
      { name: "Funded",          targetPct: 0,  maxDailyLossPct: 5, maxTotalDrawdownPct: 12, timeLimitDays: 0 },
    ],
  },
  {
    id: "the5ers",
    name: "The 5%ers Hyper Growth",
    phases: [
      { name: "Level 1", targetPct: 6, maxDailyLossPct: 100, maxTotalDrawdownPct: 4, timeLimitDays: 0 },
      { name: "Level 2", targetPct: 5, maxDailyLossPct: 100, maxTotalDrawdownPct: 4, timeLimitDays: 0 },
      { name: "Funded",  targetPct: 0, maxDailyLossPct: 100, maxTotalDrawdownPct: 4, timeLimitDays: 0 },
    ],
  },
];
