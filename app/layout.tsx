import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Prop Firm Tracker",
  description:
    "A dashboard for prop-firm traders — log trades, track drawdown, monitor challenge progress with real evaluation rules baked in.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
