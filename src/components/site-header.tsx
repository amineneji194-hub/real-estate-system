import Link from "next/link";

import { SALON } from "@/lib/salon";

const LIENS = [
  { href: "/#prestations", texte: "Prestations" },
  { href: "/#mariage", texte: "Mariage" },
  { href: "/#hammam", texte: "Hammam & Spa" },
  { href: "/#infos", texte: "Le studio" },
];

export function SiteHeader({ sobre = false }: { sobre?: boolean }) {
  return (
    <header className="sticky top-0 z-50 border-b border-[color:var(--filet)] bg-cream/92 backdrop-blur-sm">
      <div className="contenu flex h-20 items-center justify-between gap-6">
        <Link
          href="/"
          className="font-serif text-lg tracking-[0.3em] uppercase"
          aria-label={`${SALON.nom} — accueil`}
        >
          Glow &amp; Co
        </Link>

        {!sobre && (
          <nav aria-label="Sections du site" className="hidden items-center gap-9 md:flex">
            {LIENS.map((lien) => (
              <Link key={lien.href} href={lien.href} className="lien text-[13px] tracking-wide">
                {lien.texte}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-6">
          <a
            href={`tel:+${SALON.telephoneInternational}`}
            className="lien hidden text-[13px] tracking-wide sm:inline-block"
          >
            {SALON.telephone}
          </a>
          {!sobre && (
            <Link href="/reservation" className="bouton bouton-petit hidden md:inline-flex">
              Réserver
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
