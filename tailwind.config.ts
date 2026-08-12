import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { brand: { green: "#22C55E", blue: "#3B82F6", warn: "#F59E0B", danger: "#EF4444" } } } },
  plugins: [],
};
export default config;
