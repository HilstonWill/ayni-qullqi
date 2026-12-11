import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Paleta azul financiero (v2). Los nombres de los tokens se conservan: andino = azul primario, terracota = acento turquesa, arena = neutros.
        andino: { DEFAULT: "#1D4ED8", dark: "#1E3A8A", deep: "#172554", light: "#DBEAFE", wash: "#EFF6FF" },
        terracota: { DEFAULT: "#0F766E", dark: "#115E59", light: "#CCFBF1" },
        oro: { DEFAULT: "#F59E0B", light: "#FEF3C7" },
        arena: { DEFAULT: "#F1F5F9", dark: "#E2E8F0" },
        tinta: { DEFAULT: "#0F172A", suave: "#475569", tenue: "#64748B" },
        linea: "#E2E8F0",
        // Semáforo validado con dataviz/validate_palette (normal y daltonismo ΔE ≥ 15)
        semaforo: { verde: "#15803D", ambar: "#E39B0B", rojo: "#B42318", ambarTexto: "#8A5300" },
        wa: { header: "#075E54", bg: "#ECE5DD", out: "#DCF8C6", check: "#34B7F1" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel: "0 1px 2px rgba(15,23,42,0.04), 0 1px 1px rgba(15,23,42,0.03)",
        alza: "0 10px 30px -12px rgba(23,37,84,0.25)",
      },
      keyframes: {
        aparecer: { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        punto: { "0%, 80%, 100%": { opacity: "0.3" }, "40%": { opacity: "1" } },
        latido: { "0%": { boxShadow: "0 0 0 0 rgba(13,148,136,0.55)" }, "100%": { boxShadow: "0 0 0 10px rgba(13,148,136,0)" } },
      },
      animation: {
        aparecer: "aparecer 0.3s ease-out both",
        punto: "punto 1.2s infinite",
        latido: "latido 1.6s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
