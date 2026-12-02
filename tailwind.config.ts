import type { Config } from "tailwindcss";

// Neutral working brand until the firm's name and brand are decided.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b0b0c",
        "ink-2": "#55575c",
        "ink-3": "#8c8e93",
        warm: "#eef0f2",
        line: "#e2e4e8",
        "line-2": "#c6c9cf",
        "line-strong": "#3a3c40",
        accent: { DEFAULT: "#2f5bff", hover: "#2349d9", press: "#1b3ab3", soft: "#e3e9ff" },
        ok: "#00875e",
        risk: "#c8243b",
      },
      fontFamily: { sans: ["'Inter Tight'", "system-ui", "-apple-system", "Helvetica Neue", "Arial", "sans-serif"] },
      letterSpacing: { eyebrow: "0.2em" },
      transitionTimingFunction: { state: "cubic-bezier(0.4, 0, 0.2, 1)" },
    },
  },
  plugins: [],
};
export default config;
