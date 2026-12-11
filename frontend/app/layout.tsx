import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { Asistente } from "@/components/asistente/Asistente";
import { Footer } from "@/components/Footer";
import { Providers } from "@/components/Providers";
import { Transicion } from "@/components/Transicion";
import { TopBar } from "@/components/TopBar";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Sora({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Qullqi Masi · Prueba de estrés y financiamiento para la MYPE", template: "%s · Qullqi Masi" },
  description:
    "Prueba de estrés frente a El Niño y otros riesgos, ruta de financiamiento pagable y pasaporte financiero para MYPE de Cusco. Demostración con datos ficticios.",
  applicationName: "Qullqi Masi",
  openGraph: {
    title: "Qullqi Masi · Prueba de estrés y financiamiento para la MYPE",
    description: "Cuánto aguanta su negocio y qué financiamiento puede pagar (demostración).",
    type: "website",
    locale: "es_PE",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#172554" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${display.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <TopBar />
        <div className="flex-1">
          <Providers>
            <Transicion seccion="general">{children}</Transicion>
          </Providers>
        </div>
        <Footer />
        <Asistente />
      </body>
    </html>
  );
}
