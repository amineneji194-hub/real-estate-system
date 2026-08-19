import Link from "next/link";

import { SALON } from "@/lib/salon";

/**
 * Barre fixe en bas d'écran, mobile uniquement.
 * Les pages qui l'affichent doivent réserver la hauteur correspondante
 * (`pb-[5.5rem] md:pb-0`) pour ne pas masquer la fin du contenu.
 */
export function BarreReservation() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[color:var(--filet)] bg-cream/97 backdrop-blur-sm md:hidden">
      <div className="flex items-stretch gap-3 px-4 py-3">
        <a
          href={`tel:+${SALON.telephoneInternational}`}
          className="bouton bouton-ligne bouton-petit shrink-0 px-5"
          aria-label={`Appeler le salon au ${SALON.telephone}`}
        >
          Appeler
        </a>
        <Link href="/reservation" className="bouton bouton-petit grow">
          Réserver
        </Link>
      </div>
    </div>
  );
}
