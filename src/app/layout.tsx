import type { Metadata } from "next";
import { Inter, Playfair_Display, Great_Vibes } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";

// Tipografías del prototipo, alojadas con el sitio (sin pedirlas a Google desde el navegador)
const texto = Inter({
  variable: "--fuente-texto",
  subsets: ["latin"],
});

const titulos = Playfair_Display({
  variable: "--fuente-titulos",
  subsets: ["latin"],
});

const portada = Great_Vibes({
  variable: "--fuente-portada",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "TurnoFlash",
  description:
    "Plataforma web que conecta organizadores que buscan salón, locales que necesitan personal y camareros que buscan turnos en Quito, con agente de WhatsApp.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // La CSP con nonce exige renderizado dinámico (ver src/proxy.ts)
  await connection();

  return (
    <html
      lang="es"
      className={`${texto.variable} ${titulos.variable} ${portada.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
