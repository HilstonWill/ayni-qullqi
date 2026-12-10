import type { Metadata, Viewport } from "next";
import { Baloo_2, Inter } from "next/font/google";
import { Providers } from "@/components/Providers";
import { TopBar } from "@/components/TopBar";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Baloo_2({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: "Ayni Qullqi · El respaldo llega antes que la sequía (demo)",
  description:
    "Alerta de sequía por distrito, prueba de estrés El Niño y crédito de emergencia preaprobado para MYPE de Cusco. Demo con datos ficticios.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1F7A4D" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${display.variable}`}>
      <body className="min-h-screen font-sans">
        <TopBar />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
