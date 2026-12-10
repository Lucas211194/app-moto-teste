import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Abertura } from "@/components/abertura/abertura";
import { RegistrarSW } from "@/components/pwa/registrar-sw";
import { SCRIPT_INICIAL } from "@/lib/acessibilidade/preferencias";
import { SCRIPT_ABERTURA } from "@/lib/abertura";
import { Providers } from "./providers";

const instrumentSans = localFont({
  src: [
    { path: "../styles/fonts/instrument-sans-latin-wght-normal.woff2", weight: "400 700" },
    { path: "../styles/fonts/instrument-sans-latin-ext-wght-normal.woff2", weight: "400 700" },
  ],
  variable: "--font-instrument-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Rodagem", template: "%s · Rodagem" },
  description: "Abastecimentos, manutenção e revisões dos seus veículos num lugar só.",
  applicationName: "Rodagem",
  appleWebApp: { capable: true, title: "Rodagem", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f1ec" },
    { media: "(prefers-color-scheme: dark)", color: "#121314" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${instrumentSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Aplica os Ajustes de acessibilidade antes da primeira pintura (sem piscar) */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_INICIAL }} />
        {/* Decide se a abertura animada roda (1x por sessão, nunca com menos movimento) */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_ABERTURA }} />
      </head>
      <body className="min-h-full bg-bg text-ink">
        <Abertura />
        <a href="#conteudo" className="pular-conteudo">
          Pular para o conteúdo
        </a>
        <Providers>{children}</Providers>
        <RegistrarSW />
      </body>
    </html>
  );
}
