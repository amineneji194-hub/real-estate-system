import Link from "next/link";

import { Logo } from "@/components/brand";
import { Separator } from "@/components/ui/separator";

const GROUPS = [
  {
    title: "Produit",
    links: [
      { href: "#systeme", label: "Le système" },
      { href: "#resultats", label: "Résultats" },
      { href: "#tarifs", label: "Tarifs" },
      { href: "/dashboard", label: "Démo du CRM" },
      { href: "/analytics", label: "Démo analytics" },
    ],
  },
  {
    title: "Plateforme",
    links: [
      { href: "/rendez-vous", label: "Prise de rendez-vous" },
      { href: "/whatsapp", label: "Relance WhatsApp" },
      { href: "/parametres", label: "Paramètres" },
      { href: "/admin", label: "Administration" },
    ],
  },
  {
    title: "Ressources",
    links: [
      { href: "#faq", label: "Questions fréquentes" },
      { href: "/estimation", label: "Formulaire vendeur" },
      { href: "#resultats", label: "Étude de cas" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              La plateforme d&apos;acquisition de mandats conçue pour les agences immobilières
              tunisiennes. Des propriétaires vendeurs qualifiés, chaque semaine.
            </p>
            <p className="mt-4 text-xs text-muted-foreground">
              Tunis · Sousse · Sfax — support en français et en arabe.
            </p>
          </div>

          {GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-[13px] font-semibold text-foreground">{group.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={`${group.title}-${link.href}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="rounded text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <Separator className="my-10" />

        <div className="flex flex-col gap-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Estate Growth System. Tous droits réservés.</p>
          <p className="rounded-md border border-warning/30 bg-warning/10 px-2.5 py-1 font-medium text-warning">
            Démonstration produit — chiffres, témoignages et données illustratifs.
          </p>
        </div>
      </div>
    </footer>
  );
}
