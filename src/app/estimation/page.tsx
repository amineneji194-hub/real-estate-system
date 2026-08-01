import type { Metadata } from "next";
import Link from "next/link";
import { Clock4, MapPinned, ShieldCheck, Star, TrendingUp, Users } from "lucide-react";

import { Logo } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { LeadForm } from "@/components/lead-form/lead-form";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Estimation gratuite de votre bien en Tunisie",
  description:
    "Obtenez la valeur de marché de votre appartement, villa ou terrain en moins de 90 secondes. Estimation gratuite, sans engagement, réalisée par des experts de votre quartier.",
  alternates: { canonical: "/estimation" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Combien vaut votre bien ? Estimation gratuite en 90 secondes",
    description:
      "Appartement, villa, terrain ou local — recevez une fourchette de valorisation basée sur les transactions réelles de votre quartier.",
  },
};

const TRUST = [
  {
    icon: Clock4,
    title: "90 secondes",
    body: "Quatre questions simples, aucune inscription, aucun document à fournir.",
  },
  {
    icon: MapPinned,
    title: "Prix de votre quartier",
    body: "La valorisation s'appuie sur les transactions comparables du secteur, pas sur une moyenne nationale.",
  },
  {
    icon: ShieldCheck,
    title: "Zéro revente de données",
    body: "Vos coordonnées servent uniquement à vous transmettre l'estimation. Jamais partagées.",
  },
  {
    icon: Users,
    title: "Un expert de votre ville",
    body: "Le négociateur qui vous rappelle connaît votre rue, pas seulement votre gouvernorat.",
  },
];

export default function EstimationPage() {
  return (
    <div className="min-h-dvh bg-background">
      {/* Deliberately minimal chrome: no nav links competing with the form. */}
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 sm:px-8">
          <Link href="/" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo />
            <span className="sr-only">Retour à l&apos;accueil</span>
          </Link>

          <div className="ml-auto flex items-center gap-3">
            <Badge variant="success" className="hidden sm:inline-flex">
              <ShieldCheck />
              Estimation gratuite
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="contenu" className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
          {/* --------------------------- Form --------------------------- */}
          <div className="min-w-0">
            <Reveal mode="mount">
              <h1 className="text-balance text-3xl leading-[1.1] tracking-[-0.03em] sm:text-[2.75rem]">
                Combien vaut réellement votre bien&nbsp;?
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                Répondez à quatre questions. Vous recevez une fourchette de valorisation basée sur
                les ventes réelles de votre quartier — gratuitement et sans engagement.
              </p>
            </Reveal>

            <Reveal mode="mount" delay={0.12} className="mt-8">
              <LeadForm />
            </Reveal>
          </div>

          {/* ------------------------- Reassurance ------------------------ */}
          <aside className="lg:sticky lg:top-10 lg:self-start">
            <Reveal mode="mount" delay={0.2}>
              <div className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center gap-2">
                  <span className="flex" aria-hidden>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-4 fill-warning text-warning" />
                    ))}
                  </span>
                  <span className="text-sm font-medium">4,9 / 5</span>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed">
                  « J&apos;ai reçu la fourchette en deux minutes et un négociateur m&apos;a rappelée
                  le lendemain matin. Le bien était vendu six semaines plus tard. »
                </p>
                <p className="mt-3 text-[13px] text-muted-foreground">
                  Leïla M. — propriétaire à Ennasr 2
                </p>
                <p className="mt-3 text-[11px] text-muted-foreground">
                  Témoignage illustratif · environnement de démonstration
                </p>
              </div>

              <ul className="mt-6 space-y-5">
                {TRUST.map((item) => (
                  <li key={item.title} className="flex gap-3.5">
                    <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                      <item.icon className="size-[18px]" aria-hidden />
                    </span>
                    <div>
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <Separator className="my-7" />

              <div className="rounded-xl bg-muted/50 p-5">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <TrendingUp className="size-4 text-success" aria-hidden />
                  Le marché bouge
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  Les prix au m² du Grand Tunis ont progressé de{" "}
                  <span className="tnum font-semibold text-foreground">+6,8 %</span> sur douze mois.
                  Une estimation datant de plus de six mois est déjà obsolète.
                </p>
                <p className="mt-2.5 text-[11px] text-muted-foreground">
                  Donnée illustrative de démonstration.
                </p>
              </div>
            </Reveal>
          </aside>
        </div>
      </main>
    </div>
  );
}
