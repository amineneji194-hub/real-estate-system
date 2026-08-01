import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";

import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-stack",
  display: "swap",
  weight: ["400", "500"],
});

const SITE_URL = "https://estategrowth.tn";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Estate Growth System — Le système d'acquisition des agences immobilières tunisiennes",
    template: "%s · Estate Growth System",
  },
  description:
    "Estate Growth System génère, qualifie et convertit des propriétaires vendeurs en mandats signés. Capture de leads, scoring d'intention, relance WhatsApp automatisée et pilotage temps réel — conçu pour le marché tunisien.",
  keywords: [
    "génération de leads immobiliers",
    "agence immobilière Tunisie",
    "CRM immobilier",
    "mandats de vente",
    "estimation immobilière Tunis",
    "leads vendeurs",
    "logiciel immobilier tunisien",
  ],
  authors: [{ name: "Estate Growth System" }],
  creator: "Estate Growth System",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_TN",
    url: SITE_URL,
    siteName: "Estate Growth System",
    title: "Estate Growth System — Des propriétaires vendeurs, chaque semaine.",
    description:
      "La plateforme d'acquisition qui transforme votre agence en machine à mandats. Leads vendeurs qualifiés, relance automatisée, pilotage complet.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Estate Growth System",
    description:
      "La plateforme d'acquisition de mandats pour les agences immobilières tunisiennes.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111318" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${inter.variable} ${mono.variable}`}>
      <body className="min-h-dvh font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delayDuration={200} skipDelayDuration={300}>
            <a
              href="#contenu"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
            >
              Aller au contenu principal
            </a>
            {children}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
