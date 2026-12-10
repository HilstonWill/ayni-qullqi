import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Paleta de la especificación, llevada a tonos más firmes
        andino: { DEFAULT: "#1F7A4D", dark: "#145C39", deep: "#0E3B26", light: "#E6F2EB", wash: "#F2F8F4" },
        terracota: { DEFAULT: "#C2562D", dark: "#9E4220", light: "#F8E7DF" },
        oro: { DEFAULT: "#E3A92B", light: "#FBF1DA" },
        arena: { DEFAULT: "#F6F1E7", dark: "#EAE1CF" },
        tinta: { DEFAULT: "#14201A", suave: "#4A5650", tenue: "#7B857F" },
        linea: "#E3E6E1",
        // Semáforo validado con dataviz/validate_palette (normal y daltonismo ΔE ≥ 15)
        semaforo: { verde: "#15803D", ambar: "#E39B0B", rojo: "#B42318", ambarTexto: "#8A5300" },
        wa: { header: "#075E54", bg: "#ECE5DD", out: "#DCF8C6", check: "#34B7F1" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel: "0 1px 2px rgba(20,32,26,0.04), 0 1px 1px rgba(20,32,26,0.03)",
        alza: "0 10px 30px -12px rgba(14,59,38,0.25)",
      },
      keyframes: {
        aparecer: { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        punto: { "0%, 80%, 100%": { opacity: "0.3" }, "40%": { opacity: "1" } },
        latido: { "0%": { boxShadow: "0 0 0 0 rgba(194,86,45,0.55)" }, "100%": { boxShadow: "0 0 0 10px rgba(194,86,45,0)" } },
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
