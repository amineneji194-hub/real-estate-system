"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Ornement } from "@/components/visuels";
import { actionConnexion, type EtatConnexion } from "@/lib/auth-actions";

export function Connexion({ indice }: { indice?: { email: string; motDePasse: string } }) {
  const [etat, action, enCours] = useActionState<EtatConnexion, FormData>(
    actionConnexion,
    {},
  );

  return (
    <main id="contenu" className="flex min-h-dvh items-center">
      <div className="contenu-etroit py-20">
        <Link href="/" className="font-serif text-lg tracking-[0.3em] uppercase">
          Glow &amp; Co
        </Link>

        <p className="label mt-14 text-gold">Espace salon</p>
        <h1 className="titre-section mt-5">Connexion</h1>
        <p className="mt-5 max-w-sm text-[15px] text-ink/65">
          Réservé à l'équipe du studio. L'agenda, les indicateurs et la création de
          rendez-vous se trouvent derrière cette porte.
        </p>

        <form action={action} className="mt-12 max-w-sm">
          <div className="grid gap-8">
            <label className="block">
              <span className="label text-ink/45">Email</span>
              <input
                name="email"
                type="email"
                className="champ mt-2"
                autoComplete="username"
                required
              />
            </label>

            <label className="block">
              <span className="label text-ink/45">Mot de passe</span>
              <input
                name="motDePasse"
                type="password"
                className="champ mt-2"
                autoComplete="current-password"
                required
              />
            </label>
          </div>

          {etat.erreur && (
            <p role="alert" className="mt-8 border-l-2 border-ink py-2 pl-4 text-[15px]">
              {etat.erreur}
            </p>
          )}

          <button type="submit" className="bouton mt-10 w-full" disabled={enCours}>
            {enCours ? "Connexion…" : "Entrer"}
          </button>
        </form>

        {indice && (
          <p className="mt-10 max-w-sm border-l-2 border-gold py-2 pl-4 text-[13px] text-ink/60">
            Développement local — identifiants par défaut&nbsp;: {indice.email} /{" "}
            {indice.motDePasse}. Définissez <code>ADMIN_EMAIL</code>,{" "}
            <code>ADMIN_PASSWORD</code> et <code>ADMIN_SECRET</code> avant toute mise
            en ligne.
          </p>
        )}

        <Ornement className="mt-16 h-14 w-3" />
      </div>
    </main>
  );
}
