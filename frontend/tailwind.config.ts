import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        andino: { DEFAULT: "#1F7A4D", dark: "#165C3A", light: "#E3F1E9" },
        terracota: { DEFAULT: "#C2562D", light: "#F7E4DB" },
        arena: { DEFAULT: "#F6F1E7", dark: "#EAE1CF" },
        semaforo: { verde: "#16A34A", ambar: "#D97706", rojo: "#DC2626" },
        wa: { header: "#075E54", bg: "#ECE5DD", out: "#DCF8C6", check: "#34B7F1" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      keyframes: {
        "aparecer": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "punto": { "0%, 80%, 100%": { opacity: "0.3" }, "40%": { opacity: "1" } },
      },
      animation: {
        aparecer: "aparecer 0.3s ease-out both",
        punto: "punto 1.2s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
