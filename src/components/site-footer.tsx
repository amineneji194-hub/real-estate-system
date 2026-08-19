import Link from "next/link";

import { SALON } from "@/lib/salon";

export function SiteFooter() {
  return (
    <footer className="relative z-1 bg-ink text-cream">
      <div className="contenu py-16 md:py-24">
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <p className="font-serif text-2xl tracking-[0.3em] uppercase">Glow &amp; Co</p>
            <p className="mt-4 max-w-xs text-sm text-cream/60">
              {SALON.baseline}. Fondé en {SALON.fondee} par {SALON.fondatrice}, à{" "}
              {SALON.ville.split(",")[0]}.
            </p>
          </div>

          <div>
            <p className="label text-gold">Le studio</p>
            <address className="mt-5 space-y-1 text-sm not-italic text-cream/75">
              <p>{SALON.adresse}</p>
              <p>{SALON.ville}</p>
              <p className="pt-3">
                <a href={`tel:+${SALON.telephoneInternational}`} className="lien">
                  {SALON.telephone}
                </a>
              </p>
              <p>
                <a
                  href={SALON.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="lien"
                >
                  @{SALON.instagram}
                </a>
              </p>
            </address>
          </div>

          <div>
            <p className="label text-gold">Horaires</p>
            <p className="mt-5 text-sm text-cream/75">{SALON.horaires}</p>
            <Link href="/reservation" className="bouton bouton-clair mt-7 w-full sm:w-auto">
              Réserver
            </Link>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-cream/15 pt-7 text-xs tracking-wide text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {SALON.fondee}–{new Date().getFullYear()} {SALON.nom} · Hammam-Lif, Tunisie</p>
          <Link href="/admin" className="lien">
            Espace salon
          </Link>
        </div>
      </div>
    </footer>
  );
}
