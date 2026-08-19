import type { Metadata } from "next";

import { SiteHeader } from "@/components/site-header";

import { Tunnel } from "./tunnel";

export const metadata: Metadata = {
  title: "Réserver",
  description:
    "Réservez votre rendez-vous chez Glow & Co à Hammam-Lif : prestation, praticienne, créneau. Confirmation immédiate sur WhatsApp.",
  robots: { index: true, follow: true },
};

export default async function PageReservation({
  searchParams,
}: {
  searchParams: Promise<{ prestation?: string }>;
}) {
  const { prestation } = await searchParams;

  return (
    <>
      <SiteHeader sobre />
      <main id="contenu">
        <Tunnel prestationInitiale={prestation} />
      </main>
    </>
  );
}
