import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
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
  title: { default: "Minha Moto", template: "%s · Minha Moto" },
  description: "Abastecimentos, manutenção e revisões da sua moto num lugar só.",
  applicationName: "Minha Moto",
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
    <html lang="pt-BR" className={`${instrumentSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-bg text-ink">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
