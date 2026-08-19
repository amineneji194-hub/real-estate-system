import type { Metadata } from "next";

import { indicateurs, rendezVousDuJour, semaineVue, versVue } from "@/lib/agenda";
import { emailAdmin, estAdministratrice, identifiantsParDefaut } from "@/lib/auth";
import { aujourdhui, lundiDeLaSemaine } from "@/lib/time";

import { Connexion } from "./connexion";
import { Tableau } from "./tableau";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Espace salon",
  robots: { index: false, follow: false },
};

export default async function PageAdmin() {
  if (!(await estAdministratrice())) {
    // L'indice n'apparaît qu'en développement : en production, un studio qui
    // n'a pas défini ses variables voit l'avertissement du README, pas le mot
    // de passe.
    const indice =
      identifiantsParDefaut() && process.env.NODE_ENV !== "production"
        ? { email: emailAdmin(), motDePasse: "GlowAndCo2026" }
        : undefined;

    return <Connexion indice={indice} />;
  }

  const jour = aujourdhui();

  return (
    <Tableau
      jour={jour}
      rdvJour={rendezVousDuJour(jour).map(versVue)}
      valeurs={indicateurs()}
      semaineInitiale={semaineVue(lundiDeLaSemaine(jour))}
    />
  );
}
