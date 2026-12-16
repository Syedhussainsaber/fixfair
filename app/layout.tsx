import type { Metadata } from "next";
import { Archivo, Source_Sans_3 } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], weight: ["600", "700", "800"], display: "swap" });
const sourceSans = Source_Sans_3({ variable: "--font-source", subsets: ["latin"], weight: ["400", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: "Fixfair (sample site with made-up data)",
  description: "Sample car-repair price guide with a shop request form and shop login. All cars, shops and prices are invented.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-US" className={`${archivo.variable} ${sourceSans.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <p className="bg-asphalt px-4 py-2 text-center text-sm font-semibold text-white">
          Sample site with made-up data. Fixfair, its shops and its prices are invented.
        </p>
        <header className="border-b border-line bg-paper">
          <nav aria-label="Main" className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <Link href="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
              <span aria-hidden="true" className="grid size-8 place-items-center rounded-md bg-signal text-white">
                F
              </span>
              Fixfair
            </Link>
            <Link href="/shop" className="rounded-md px-3 py-2 text-sm font-semibold underline-offset-4 hover:underline">
              Shop login
            </Link>
          </nav>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="mt-12 border-t border-line px-4 py-8 text-center text-sm text-ink-soft">
          <p className="font-semibold text-ink">Sample site by Syed Hussain Saber. Cars, shops and prices are made up.</p>
        </footer>
      </body>
    </html>
  );
}
