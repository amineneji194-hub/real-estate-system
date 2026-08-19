import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";

import { SALON } from "@/lib/salon";

import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

/** À remplacer par le domaine réel au moment de la mise en ligne. */
export const SITE_URL = "https://glowandco.tn";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SALON.nom} — ${SALON.baseline} · ${"Hammam-Lif"}`,
    template: `%s · ${SALON.nom}`,
  },
  description:
    "Glow & Co, studio hair & make-up à Hammam-Lif. Coiffure, couleur, make-up mariée, ongles, soins et Hammam Spa Aroussa. Réservation en ligne, 7j/7 de 10h à 19h.",
  keywords: [
    "coiffeur Hammam-Lif",
    "make-up mariée Tunisie",
    "salon de beauté Boumhal",
    "hammam spa aroussa",
    "microblading Ben Arous",
    "manucure gel Hammam-Lif",
  ],
  authors: [{ name: SALON.nom }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_TN",
    url: SITE_URL,
    siteName: SALON.nom,
    title: `${SALON.nom} — ${SALON.baseline}`,
    description:
      "Studio hair & make-up à Hammam-Lif depuis 2019. Réservez votre rendez-vous en ligne.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  themeColor: "#faf7f2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${playfair.variable} ${inter.variable}`}>
      <body className="min-h-dvh">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:tracking-[0.2em] focus:text-cream focus:uppercase"
        >
          Aller au contenu
        </a>
        {children}
      </body>
    </html>
  );
}
