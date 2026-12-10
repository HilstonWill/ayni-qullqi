import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Providers } from "@/components/Providers";
import { TopBar } from "@/components/TopBar";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Sora({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Ayni Qullqi · El respaldo llega antes que la sequía", template: "%s · Ayni Qullqi" },
  description:
    "Alerta de sequía por distrito, prueba de estrés El Niño y crédito de emergencia preaprobado para MYPE de Cusco. Demo con datos ficticios.",
  applicationName: "Ayni Qullqi",
  openGraph: {
    title: "Ayni Qullqi · El respaldo llega antes que la sequía",
    description: "Alerta, prueba de estrés y respaldo financiero para MYPE de Cusco frente a El Niño (demo).",
    type: "website",
    locale: "es_PE",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0E3B26" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${display.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <TopBar />
        <div className="flex-1">
          <Providers>{children}</Providers>
        </div>
        <Footer />
      </body>
    </html>
  );
}
