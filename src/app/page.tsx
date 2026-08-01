import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  CalendarCheck,
  Check,
  Clock4,
  Filter,
  Gauge,
  LineChart,
  Lock,
  MessageCircle,
  Quote,
  Route,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Users,
  Zap,
} from "lucide-react";

import { SiteNav } from "@/components/marketing/site-nav";
import { SiteFooter } from "@/components/marketing/site-footer";
import { HeroPreview } from "@/components/marketing/hero-preview";
import { Eyebrow, Section, SectionHeading } from "@/components/marketing/section";
import { Faq } from "@/components/marketing/faq";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Estate Growth System — Des propriétaires vendeurs qualifiés, chaque semaine",
  description:
    "La plateforme d'acquisition de mandats pour agences immobilières tunisiennes : capture de leads vendeurs, scoring d'intention, relance WhatsApp automatisée, prise de rendez-vous et pilotage temps réel.",
  alternates: { canonical: "/" },
};

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

const HERO_PROOF = [
  { value: "312", label: "leads vendeurs / mois", sub: "moyenne par agence active" },
  { value: "4 min", label: "temps de réponse", sub: "premier contact automatisé" },
  { value: "3,4×", label: "mandats signés", sub: "vs. prospection manuelle" },
];

const PAINS = [
  {
    icon: Clock4,
    title: "Le lead refroidit en 30 minutes",
    body: "Un propriétaire qui demande une estimation contacte en moyenne trois agences le même jour. Celle qui répond en premier signe le mandat dans 4 cas sur 10.",
  },
  {
    icon: Filter,
    title: "80 % du temps part sur des curieux",
    body: "Sans qualification, vos négociateurs se déplacent pour des biens qui ne seront jamais mis en vente — et manquent ceux qui le seront.",
  },
  {
    icon: BarChart3,
    title: "Aucune visibilité sur ce qui rapporte",
    body: "Combien coûte un mandat signé ? Quelle source performe ? Sans mesure, chaque dinar de publicité est un pari.",
  },
];

const PILLARS = [
  {
    icon: Target,
    step: "01",
    title: "Capter",
    headline: "Un tunnel d'estimation qui convertit 13 % des visiteurs",
    body: "Formulaire en 4 étapes conçu pour le propriétaire tunisien : type de bien, quartier, surface, délai de vente. Progression visible, aucun champ inutile, saisie mobile en moins de 90 secondes.",
    points: [
      "Estimation instantanée par quartier",
      "Validation du numéro +216",
      "Reprise automatique si abandon",
    ],
  },
  {
    icon: Gauge,
    step: "02",
    title: "Qualifier",
    headline: "Un score d'intention de 0 à 100 sur chaque lead",
    body: "Le moteur pondère le délai de vente, la valeur estimée, la motivation déclarée et le comportement sur le formulaire. Vos négociateurs travaillent la liste dans le bon ordre, dès le matin.",
    points: [
      "Attribution automatique par secteur",
      "Priorisation des dossiers > 500 000 DT",
      "Détection des doublons",
    ],
  },
  {
    icon: MessageCircle,
    step: "03",
    title: "Convertir",
    headline: "Relance WhatsApp automatique en 90 secondes",
    body: "Séquences prêtes à l'emploi J+0, J+2, J+7 et réactivation à 90 jours. Le propriétaire reçoit un message personnalisé pendant qu'il est encore devant son écran.",
    points: [
      "Modèles validés Meta Business",
      "Prise de rendez-vous intégrée",
      "Reprise humaine en un clic",
    ],
  },
];

const FEATURES = [
  { icon: Route, title: "Routage intelligent", body: "Chaque lead part au bon négociateur selon le secteur, la charge et le taux de conversion." },
  { icon: BellRing, title: "Alertes temps réel", body: "Notification mobile dès qu'un lead à fort potentiel arrive. Plus aucun dossier oublié." },
  { icon: CalendarCheck, title: "Agenda synchronisé", body: "Le propriétaire réserve son créneau d'estimation seul. Confirmation et rappel automatiques." },
  { icon: LineChart, title: "Analytics de revenus", body: "Coût par lead, coût par mandat, valeur du pipeline — par source, par ville, par négociateur." },
  { icon: Users, title: "Pilotage d'équipe", body: "Temps de réponse, taux de transformation et classement individuel, mis à jour en continu." },
  { icon: ShieldCheck, title: "Données protégées", body: "Hébergement chiffré, journal d'audit complet, export permanent. Vos leads restent les vôtres." },
];

const RESULTS = [
  {
    agency: "Immobilière Carthage",
    city: "Tunis",
    before: "9 mandats / trimestre",
    after: "31 mandats / trimestre",
    quote: "On ne court plus après les vendeurs. Le matin, la liste est déjà triée par priorité.",
    person: "Directeur d'agence",
  },
  {
    agency: "Agence Marsa Prestige",
    city: "La Marsa",
    before: "72 h de délai de réponse",
    after: "6 min de délai de réponse",
    quote: "La relance automatique a doublé notre taux de rendez-vous en six semaines.",
    person: "Responsable commercial",
  },
  {
    agency: "Sahel Immo",
    city: "Sousse",
    before: "Coût par mandat inconnu",
    after: "410 DT par mandat signé",
    quote: "Pour la première fois, je sais exactement combien me coûte un mandat.",
    person: "Gérante",
  },
];

const PLANS = [
  {
    name: "Starter",
    price: "590",
    tagline: "Pour l'agence indépendante qui structure enfin son acquisition.",
    features: [
      "Jusqu'à 120 leads vendeurs / mois",
      "3 utilisateurs",
      "Tunnel d'estimation + CRM",
      "Relance WhatsApp (2 séquences)",
      "Tableau de bord analytics",
      "Support e-mail sous 24 h",
    ],
    cta: "Démarrer",
    featured: false,
  },
  {
    name: "Growth",
    price: "1 200",
    tagline: "Le standard des agences en croissance sur le Grand Tunis et le Sahel.",
    features: [
      "Jusqu'à 400 leads vendeurs / mois",
      "8 utilisateurs",
      "Scoring d'intention avancé",
      "Séquences WhatsApp illimitées",
      "Routage automatique par secteur",
      "Agenda et rappels automatiques",
      "Accompagnement mensuel dédié",
    ],
    cta: "Choisir Growth",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Sur mesure",
    tagline: "Réseaux multi-agences et promoteurs avec plusieurs points de vente.",
    features: [
      "Volume de leads illimité",
      "Utilisateurs illimités",
      "Multi-agences et permissions fines",
      "API et intégrations sur mesure",
      "Journal d'audit et conformité",
      "Interlocuteur unique + SLA 4 h",
    ],
    cta: "Parler à un expert",
    featured: false,
  },
];

const FAQ_ITEMS = [
  {
    question: "En combien de temps les premiers leads arrivent-ils ?",
    answer:
      "Le tunnel d'estimation est en ligne sous 72 heures. Les premières demandes de propriétaires arrivent généralement dans la première semaine de diffusion, le temps que les campagnes sortent de leur phase d'apprentissage.",
  },
  {
    question: "Est-ce que ce sont de vrais propriétaires vendeurs ?",
    answer:
      "Chaque lead a rempli un formulaire détaillé : type de bien, quartier, surface, délai de vente et motivation. Le score d'intention vous indique lesquels sont prêts à signer maintenant et lesquels demandent un travail de fond. Vous ne payez pas pour du volume, vous pilotez de la qualité.",
  },
  {
    question: "Faut-il des compétences techniques ?",
    answer:
      "Aucune. La plateforme est livrée configurée pour votre secteur et vos types de biens. Vos négociateurs n'ont qu'une chose à faire : ouvrir la liste du jour et appeler du haut vers le bas.",
  },
  {
    question: "Comment fonctionne la relance WhatsApp ?",
    answer:
      "Nous connectons votre numéro WhatsApp Business officiel. Dès qu'un formulaire est validé, un message personnalisé part automatiquement. Vos équipes reprennent la conversation à la main quand le propriétaire répond — l'automatisation s'arrête d'elle-même.",
  },
  {
    question: "À qui appartiennent les données ?",
    answer:
      "À votre agence, sans réserve. Export CSV complet disponible à tout moment, y compris après résiliation. Aucun lead n'est revendu ni partagé avec une autre agence.",
  },
  {
    question: "Et si nous voulons arrêter ?",
    answer:
      "L'abonnement est mensuel et sans engagement au-delà des 90 premiers jours, le temps nécessaire pour que les campagnes atteignent leur régime. Vous partez avec l'intégralité de votre base.",
  },
];

/* ------------------------------------------------------------------ */

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "Estate Growth System",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description:
          "Plateforme d'acquisition et de conversion de leads vendeurs pour les agences immobilières tunisiennes.",
        offers: {
          "@type": "Offer",
          price: "590",
          priceCurrency: "TND",
          availability: "https://schema.org/InStock",
        },
        areaServed: { "@type": "Country", name: "Tunisie" },
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Static, developer-authored object — no user input reaches this string.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <SiteNav />

      <main id="contenu">
        {/* ============================= HERO ============================= */}
        <section className="relative overflow-hidden px-5 pb-24 pt-28 sm:px-8 sm:pb-32 sm:pt-36">
          <div
            aria-hidden
            className="mask-fade-b pointer-events-none absolute inset-0 -z-10 bg-grid opacity-[0.55] dark:opacity-40"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full opacity-60 blur-[100px]"
            style={{ background: "radial-gradient(circle, var(--surface-glow), transparent 65%)" }}
          />

          <div className="mx-auto w-full max-w-6xl">
            <Reveal mode="mount" className="flex flex-col items-center text-center">
              <Eyebrow>
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-70" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-success" />
                </span>
                Conçu pour le marché immobilier tunisien
              </Eyebrow>

              <h1 className="mt-7 max-w-4xl text-balance text-[2.5rem] leading-[1.05] tracking-[-0.03em] sm:text-6xl md:text-[4.25rem]">
                Des propriétaires <span className="text-gradient">vendeurs</span>,
                <br className="hidden sm:block" /> livrés chaque semaine.
              </h1>

              <p className="mt-6 max-w-2xl text-pretty text-[16px] leading-relaxed text-muted-foreground sm:text-lg">
                Estate Growth System capte, qualifie et relance automatiquement les propriétaires
                qui veulent vendre à Tunis, Sousse, Sfax et sur tout le littoral. Votre équipe ne
                prospecte plus&nbsp;: elle signe des mandats.
              </p>

              <div className="mt-9 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row">
                <Button asChild size="xl" className="w-full sm:w-auto">
                  <Link href="/estimation">
                    Recevoir mes premiers leads
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="xl" variant="outline" className="w-full sm:w-auto">
                  <Link href="/dashboard">Explorer la plateforme</Link>
                </Button>
              </div>

              <p className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[13px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5 text-success" aria-hidden />
                  Mise en ligne sous 72 h
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5 text-success" aria-hidden />
                  Sans engagement après 90 jours
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="size-3.5 text-success" aria-hidden />
                  Vos leads restent les vôtres
                </span>
              </p>
            </Reveal>

            <Reveal mode="mount" delay={0.18} className="mt-16 sm:mt-20">
              <HeroPreview />
            </Reveal>

            <StaggerGroup className="mt-24 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
              {HERO_PROOF.map((item) => (
                <StaggerItem key={item.label} className="bg-card px-6 py-7 text-center">
                  <p className="tnum text-4xl font-semibold tracking-[-0.03em]">{item.value}</p>
                  <p className="mt-2 text-sm font-medium">{item.label}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{item.sub}</p>
                </StaggerItem>
              ))}
            </StaggerGroup>
            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              Chiffres illustratifs issus de l&apos;environnement de démonstration.
            </p>
          </div>
        </section>

        {/* ============================ PROBLEM =========================== */}
        <Section className="border-t border-border bg-card/30">
          <SectionHeading
            eyebrow="Le vrai problème"
            title="Vous ne manquez pas d'acheteurs. Vous manquez de mandats."
            description="Sur le marché tunisien, la rareté n'est pas la demande — elle est du côté du stock. L'agence qui gagne est celle qui parle au propriétaire avant les autres."
          />

          <StaggerGroup className="mt-14 grid gap-5 md:grid-cols-3">
            {PAINS.map((pain) => (
              <StaggerItem key={pain.title}>
                <Card className="h-full bg-background p-6">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                    <pain.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-[17px]">{pain.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">
                    {pain.body}
                  </p>
                </Card>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Section>

        {/* ============================ SYSTEM ============================ */}
        <Section id="systeme" className="border-t border-border">
          <SectionHeading
            eyebrow="Le système"
            title="Trois mécaniques, une seule promesse : des mandats signés."
            description="Ce n'est pas une campagne publicitaire. C'est une chaîne complète, du premier clic du propriétaire jusqu'à la signature."
          />

          <div className="mt-16 flex flex-col gap-6">
            {PILLARS.map((pillar, i) => (
              <Reveal key={pillar.step}>
                <Card className="grid gap-8 overflow-hidden bg-card p-7 sm:p-9 lg:grid-cols-[1.05fr_1fr] lg:items-center">
                  <div className={cn(i % 2 === 1 && "lg:order-2")}>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <pillar.icon className="size-5" aria-hidden />
                      </span>
                      <div>
                        <p className="tnum text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                          Étape {pillar.step}
                        </p>
                        <p className="text-sm font-semibold text-primary">{pillar.title}</p>
                      </div>
                    </div>

                    <h3 className="mt-6 max-w-md text-2xl leading-tight sm:text-[1.75rem]">
                      {pillar.headline}
                    </h3>
                    <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
                      {pillar.body}
                    </p>

                    <ul className="mt-6 space-y-2.5">
                      {pillar.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-sm">
                          <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <PillarVisual index={i} className={cn(i % 2 === 1 && "lg:order-1")} />
                </Card>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* =========================== FEATURES =========================== */}
        <Section className="border-t border-border bg-card/30">
          <SectionHeading
            eyebrow="La plateforme"
            title="Tout ce dont une agence a besoin. Rien de plus."
            description="Chaque écran a été dessiné avec des négociateurs qui travaillent sur le terrain, pas dans un bureau produit."
          />

          <StaggerGroup className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <StaggerItem key={feature.title}>
                <Card interactive className="h-full bg-background p-6">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
                    <feature.icon className="size-[18px]" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.body}
                  </p>
                </Card>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Section>

        {/* =========================== RESULTS ============================ */}
        <Section id="resultats" className="border-t border-border">
          <SectionHeading
            eyebrow="Résultats"
            title="Ce que change un système d'acquisition."
            description="Trois agences, trois situations de départ différentes, la même mécanique."
          />

          <StaggerGroup className="mt-14 grid gap-5 lg:grid-cols-3">
            {RESULTS.map((result) => (
              <StaggerItem key={result.agency}>
                <Card className="flex h-full flex-col p-7">
                  <Quote className="size-6 text-primary/40" aria-hidden />
                  <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed">
                    « {result.quote} »
                  </blockquote>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-muted/60 p-3">
                      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                        Avant
                      </p>
                      <p className="mt-1 text-[13px] font-medium text-muted-foreground line-through decoration-destructive/50">
                        {result.before}
                      </p>
                    </div>
                    <div className="rounded-lg bg-success/10 p-3">
                      <p className="text-[10px] font-medium uppercase tracking-wide text-success">
                        Après
                      </p>
                      <p className="mt-1 text-[13px] font-semibold">{result.after}</p>
                    </div>
                  </div>

                  <Separator className="my-5" />

                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                      {result.agency
                        .split(" ")
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium">{result.agency}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {result.person} · {result.city}
                      </p>
                    </div>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </StaggerGroup>

          <Reveal className="mt-6">
            <p className="text-center text-[11px] text-muted-foreground">
              Témoignages et agences fictifs, présentés à titre d&apos;illustration du produit.
            </p>
          </Reveal>
        </Section>

        {/* =========================== PRICING ============================ */}
        <Section id="tarifs" className="border-t border-border bg-card/30">
          <SectionHeading
            eyebrow="Tarifs"
            title="Un mandat signé rembourse l'abonnement."
            description="À une commission moyenne de 3 % sur un bien à 400 000 DT, le premier mandat couvre près d'une année de plateforme."
          />

          <div className="mt-14 grid gap-5 lg:grid-cols-3 lg:items-start">
            {PLANS.map((plan) => (
              <Reveal key={plan.name} delay={plan.featured ? 0.06 : 0}>
                <Card
                  className={cn(
                    "relative flex h-full flex-col p-7",
                    plan.featured
                      ? "border-primary/40 bg-background shadow-elevated lg:-mt-4 lg:py-9"
                      : "bg-background",
                  )}
                >
                  {plan.featured && (
                    <Badge className="absolute -top-2.5 left-7" variant="solid">
                      <Sparkles />
                      Le plus choisi
                    </Badge>
                  )}

                  <h3 className="text-lg">{plan.name}</h3>
                  <p className="mt-1.5 min-h-10 text-sm leading-relaxed text-muted-foreground">
                    {plan.tagline}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="tnum text-4xl font-semibold tracking-[-0.03em]">
                      {plan.price}
                    </span>
                    {plan.price !== "Sur mesure" && (
                      <span className="text-sm text-muted-foreground">DT / mois</span>
                    )}
                  </div>

                  <Button
                    asChild
                    size="lg"
                    variant={plan.featured ? "default" : "outline"}
                    className="mt-6 w-full"
                  >
                    <Link href="/estimation">{plan.cta}</Link>
                  </Button>

                  <ul className="mt-7 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-8">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-success" aria-hidden /> Facturation en dinars,
                TVA incluse
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="size-4 text-success" aria-hidden /> Installation et formation
                offertes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="size-4 text-success" aria-hidden /> Accompagnement en français et
                en arabe
              </span>
            </div>
          </Reveal>
        </Section>

        {/* ============================== FAQ ============================= */}
        <Section id="faq" className="border-t border-border">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading
                align="left"
                eyebrow="FAQ"
                title="Les questions que posent tous les directeurs d'agence."
                description="Une question qui n'est pas ici ? Notre équipe répond en moins de 24 heures ouvrées."
              />
              <Button asChild variant="outline" size="lg" className="mt-7">
                <Link href="/estimation">
                  Parler à un expert
                  <ArrowRight />
                </Link>
              </Button>
            </div>

            <Reveal>
              <Faq items={FAQ_ITEMS} />
            </Reveal>
          </div>
        </Section>

        {/* ============================ FINAL CTA ========================= */}
        <Section className="border-t border-border">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-border bg-card px-7 py-16 text-center sm:px-14 sm:py-20">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 bg-dots opacity-60"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-0 -z-10 h-72 w-[640px] -translate-x-1/2 rounded-full opacity-80 blur-[90px]"
                style={{
                  background: "radial-gradient(circle, var(--surface-glow), transparent 70%)",
                }}
              />

              <h2 className="mx-auto max-w-2xl text-balance text-3xl leading-[1.12] sm:text-[2.75rem]">
                Pendant que vous lisez cette page, un propriétaire cherche une agence.
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                Mettez votre système d&apos;acquisition en ligne cette semaine. Les premiers leads
                arrivent avant la fin du mois.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="xl" className="w-full sm:w-auto">
                  <Link href="/estimation">
                    Lancer mon système
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="xl" variant="ghost" className="w-full sm:w-auto">
                  <Link href="/dashboard">Voir la plateforme d&apos;abord</Link>
                </Button>
              </div>

              <p className="mt-6 text-[13px] text-muted-foreground">
                Aucune carte bancaire requise pour la démonstration.
              </p>
            </div>
          </Reveal>
        </Section>
      </main>

      <SiteFooter />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Per-pillar illustrative visuals — drawn, never screenshotted       */
/* ------------------------------------------------------------------ */

function PillarVisual({ index, className }: { index: number; className?: string }) {
  const shell =
    "relative flex min-h-[290px] flex-col justify-center overflow-hidden rounded-xl border border-border bg-muted/30 p-5";

  if (index === 0) {
    return (
      <div className={cn(shell, className)} aria-hidden>
        <div className="mx-auto w-full max-w-xs rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Étape 3 sur 4</span>
            <span className="tnum font-medium text-primary">75 %</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-3/4 rounded-full bg-primary" />
          </div>

          <p className="mt-5 text-[13px] font-medium">Quelle est la surface du bien ?</p>
          <div className="mt-3 rounded-lg border border-primary bg-background px-3 py-2.5 text-[13px] ring-[3px] ring-ring/20">
            <span className="tnum">142</span> <span className="text-muted-foreground">m²</span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {["S+2", "S+3", "S+4", "S+5"].map((label, i) => (
              <div
                key={label}
                className={cn(
                  "rounded-lg border px-3 py-2 text-center text-[12px]",
                  i === 1
                    ? "border-primary bg-primary/[0.07] font-medium text-primary"
                    : "border-border bg-background text-muted-foreground",
                )}
              >
                {label}
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-lg bg-primary px-3 py-2.5 text-center text-[12px] font-medium text-primary-foreground">
            Continuer
          </div>
        </div>
      </div>
    );
  }

  if (index === 1) {
    const rows = [
      { name: "Sarra B.", score: 92, tag: "Immédiat" },
      { name: "Karim T.", score: 78, tag: "Sous 3 mois" },
      { name: "Ines J.", score: 64, tag: "Sous 6 mois" },
      { name: "Walid M.", score: 31, tag: "Se renseigne" },
    ];

    return (
      <div className={cn(shell, className)} aria-hidden>
        <div className="mx-auto w-full max-w-xs space-y-2">
          {rows.map((row) => (
            <div
              key={row.name}
              className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium">{row.name}</span>
                <span className="block text-[10px] text-muted-foreground">{row.tag}</span>
              </span>
              <span
                className={cn(
                  "tnum grid size-9 shrink-0 place-items-center rounded-lg text-[12px] font-semibold",
                  row.score >= 80
                    ? "bg-success/12 text-success"
                    : row.score >= 60
                      ? "bg-warning/15 text-warning"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {row.score}
              </span>
            </div>
          ))}
          <p className="pt-1 text-center text-[10px] text-muted-foreground">
            Trié automatiquement par intention de vente
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(shell, className)} aria-hidden>
      <div className="mx-auto w-full max-w-xs space-y-2.5">
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-[12px] leading-relaxed text-primary-foreground">
          Bonjour Sarra, votre estimation pour la villa à La Marsa est prête. Quel créneau vous
          arrange cette semaine ?
          <span className="mt-1 block text-right text-[9px] opacity-70">09:41 · automatique</span>
        </div>
        <div className="max-w-[80%] rounded-2xl rounded-bl-sm bg-card px-3.5 py-2.5 text-[12px] leading-relaxed ring-hairline">
          Bonjour, jeudi 17h ça m&apos;irait très bien.
          <span className="mt-1 block text-[9px] text-muted-foreground">09:47</span>
        </div>
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-[12px] leading-relaxed text-primary-foreground">
          Parfait, c&apos;est noté. Vous recevez la confirmation par SMS.
          <span className="mt-1 block text-right text-[9px] opacity-70">09:48 · Sarra B.A.</span>
        </div>
        <div className="flex items-center justify-center gap-1.5 pt-2 text-[10px] text-success">
          <CalendarCheck className="size-3" />
          Rendez-vous créé automatiquement
        </div>
      </div>
    </div>
  );
}
