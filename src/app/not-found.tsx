import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { Ornement } from "@/components/visuels";

export default function Introuvable() {
  return (
    <>
      <SiteHeader sobre />
      <main id="contenu" className="contenu-etroit py-28 md:py-40">
        <p className="label text-gold">Erreur 404</p>
        <h1 className="titre-section mt-6">Cette page n'existe pas</h1>
        <p className="mt-6 max-w-md text-[15px] text-ink/65">
          Le lien est peut-être ancien. Revenez à l'accueil ou prenez directement
          rendez-vous.
        </p>
        <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-5">
          <Link href="/" className="bouton">
            Accueil
          </Link>
          <Link href="/reservation" className="lien text-[13px] tracking-wide">
            Réserver
          </Link>
        </div>
        <Ornement className="mt-20 h-14 w-3" />
      </main>
    </>
  );
}
