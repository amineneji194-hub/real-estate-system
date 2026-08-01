"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Download,
  FileText,
  MapPinned,
  MessageCircle,
  PhoneCall,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Logo } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toaster";
import { CountUp } from "@/components/motion/reveal";
import { PROPERTY_META, TIMELINE_META } from "@/lib/demo-data";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

interface StoredLead {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  district: string;
  propertyType: keyof typeof PROPERTY_META;
  surface: number;
  rooms: number;
  timeline: keyof typeof TIMELINE_META;
  score: number;
  estimate: { low: number; mid: number; high: number; pricePerSqm: number } | null;
}

/** Shown when someone lands on /merci directly, with nothing in storage. */
const FALLBACK: StoredLead = {
  fullName: "Sarra Ben Salah",
  phone: "+216 20 123 456",
  email: "",
  city: "La Marsa",
  district: "Marsa Plage",
  propertyType: "villa",
  surface: 240,
  rooms: 4,
  timeline: "3mois",
  score: 84,
  estimate: { low: 1_120_000, mid: 1_235_000, high: 1_350_000, pricePerSqm: 5146 },
};

const NEXT_STEPS = [
  {
    icon: MessageCircle,
    title: "Dans les 2 minutes",
    body: "Vous recevez un message WhatsApp confirmant votre demande et récapitulant votre bien.",
  },
  {
    icon: PhoneCall,
    title: "Sous 24 heures ouvrées",
    body: "Un négociateur de votre secteur vous appelle pour affiner l'estimation et répondre à vos questions.",
  },
  {
    icon: MapPinned,
    title: "Sous 72 heures",
    body: "Visite d'estimation sur place, gratuite et sans engagement, au créneau qui vous arrange.",
  },
  {
    icon: FileText,
    title: "À l'issue de la visite",
    body: "Rapport écrit avec comparatif de quartier, prix de mise en vente conseillé et délai de vente réaliste.",
  },
];

export function ThankYouContent() {
  const reduced = useReducedMotion();
  const [lead, setLead] = React.useState<StoredLead | null>(null);
  const [isFallback, setIsFallback] = React.useState(false);

  React.useEffect(() => {
    // Small deliberate delay so the reveal reads as a result, not a redirect.
    const timer = setTimeout(() => {
      try {
        const raw = sessionStorage.getItem("egs:lead");
        if (raw) {
          setLead(JSON.parse(raw) as StoredLead);
          return;
        }
      } catch {
        /* storage unavailable — fall through */
      }
      setLead(FALLBACK);
      setIsFallback(true);
    }, 520);

    return () => clearTimeout(timer);
  }, []);

  const firstName = lead?.fullName?.split(" ")[0] ?? "";

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-5 sm:px-8">
          <Link href="/" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo />
            <span className="sr-only">Retour à l&apos;accueil</span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="contenu" className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        {/* ------------------------- Confirmation ------------------------ */}
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={reduced ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid size-16 place-items-center rounded-full bg-success/12 text-success"
          >
            <motion.span
              className="absolute inset-0 rounded-full bg-success/20"
              initial={reduced ? false : { scale: 1, opacity: 0.7 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 1.1, ease: "easeOut", delay: 0.2 }}
            />
            <Check className="size-8" strokeWidth={2.5} aria-hidden />
          </motion.div>

          <h1 className="mt-7 text-balance text-3xl leading-[1.12] tracking-[-0.03em] sm:text-[2.6rem]">
            {lead ? (
              <>C&apos;est confirmé{firstName ? `, ${firstName}` : ""}.</>
            ) : (
              <Skeleton className="mx-auto h-11 w-80" />
            )}
          </h1>

          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Votre demande est enregistrée et transmise à un négociateur de votre secteur.
            Gardez votre téléphone à portée de main.
          </p>

          {isFallback && (
            <Badge variant="warning" className="mt-4">
              Exemple de démonstration — aucune demande réelle n&apos;a été envoyée
            </Badge>
          )}
        </div>

        {/* --------------------------- Estimate -------------------------- */}
        <div className="mt-12">
          {lead?.estimate ? (
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <Card className="relative overflow-hidden p-7 sm:p-9">
                <div
                  aria-hidden
                  className="pointer-events-none absolute right-0 top-0 size-64 opacity-70 blur-3xl"
                  style={{
                    background: "radial-gradient(circle, var(--surface-glow), transparent 70%)",
                  }}
                />

                <div className="flex flex-wrap items-center gap-3">
                  <Badge>
                    <Sparkles />
                    Estimation préliminaire
                  </Badge>
                  <span className="text-[13px] text-muted-foreground">
                    {PROPERTY_META[lead.propertyType]?.label} · {lead.surface} m² ·{" "}
                    {lead.district}, {lead.city}
                  </span>
                </div>

                <p className="mt-6 text-sm text-muted-foreground">
                  Fourchette de valorisation au prix du marché
                </p>

                <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="tnum text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
                    <CountUp
                      value={lead.estimate.low}
                      format={(n) => formatCurrency(Math.round(n / 5000) * 5000)}
                    />
                  </span>
                  <span className="text-2xl text-muted-foreground">—</span>
                  <span className="tnum text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
                    <CountUp
                      value={lead.estimate.high}
                      duration={1.4}
                      format={(n) => formatCurrency(Math.round(n / 5000) * 5000)}
                    />
                  </span>
                </p>

                {/* Range visual */}
                <div className="mt-7 max-w-xl">
                  <div className="relative h-2 rounded-full bg-muted">
                    <motion.div
                      className="absolute inset-y-0 rounded-full bg-primary/25"
                      initial={reduced ? false : { width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    />
                    <motion.span
                      className="absolute top-1/2 size-4 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow-md"
                      initial={reduced ? false : { left: "0%", opacity: 0 }}
                      animate={{ left: "calc(50% - 8px)", opacity: 1 }}
                      transition={{ duration: 0.9, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>Vente rapide</span>
                    <span className="font-medium text-foreground">
                      Prix conseillé · {formatCurrency(lead.estimate.mid)}
                    </span>
                    <span>Marché haut</span>
                  </div>
                </div>

                <Separator className="my-7" />

                <dl className="grid gap-6 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Prix au m²
                    </dt>
                    <dd className="tnum mt-1.5 text-xl font-semibold">
                      {formatCurrency(lead.estimate.pricePerSqm)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Délai de vente estimé
                    </dt>
                    <dd className="mt-1.5 text-xl font-semibold">
                      {lead.timeline === "immediat" ? "6 à 9 semaines" : "8 à 14 semaines"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Votre projet
                    </dt>
                    <dd className="mt-1.5 text-xl font-semibold">
                      {TIMELINE_META[lead.timeline]?.label ?? "—"}
                    </dd>
                  </div>
                </dl>

                <p className="mt-7 rounded-lg bg-muted/60 p-4 text-[13px] leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">Comment lire ce chiffre :</span>{" "}
                  il s&apos;agit d&apos;une fourchette statistique calculée sur les transactions
                  comparables de {lead.district}. Seule une visite sur place permet de tenir compte
                  de l&apos;exposition, de l&apos;étage, des finitions et de l&apos;état du titre.
                </p>
              </Card>
            </motion.div>
          ) : (
            <Card className="p-7 sm:p-9">
              <Skeleton className="h-6 w-52" />
              <Skeleton className="mt-6 h-4 w-64" />
              <Skeleton className="mt-3 h-12 w-4/5" />
              <Skeleton className="mt-7 h-2 w-full max-w-xl rounded-full" />
              <Separator className="my-7" />
              <div className="grid gap-6 sm:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i}>
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="mt-2 h-6 w-32" />
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* --------------------------- Next step ------------------------- */}
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="flex flex-col justify-between gap-6 border-primary/30 bg-primary/[0.04] p-7">
            <div>
              <Badge variant="default">Recommandé</Badge>
              <h2 className="mt-4 text-xl leading-tight">
                Réservez votre visite d&apos;estimation maintenant
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">
                Les propriétaires qui réservent immédiatement obtiennent leur rapport écrit en
                moyenne 9 jours plus tôt — et vendent au prix conseillé bien plus souvent.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Button asChild size="lg" className="sm:flex-1">
                <Link href="/rendez-vous">
                  <CalendarCheck />
                  Choisir mon créneau
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() =>
                  toast.success("Rapport envoyé", {
                    description: "Démonstration — aucun document n'a réellement été envoyé.",
                  })
                }
              >
                <Download />
                Recevoir le PDF
              </Button>
            </div>
          </Card>

          <Card className="p-7">
            <h2 className="text-base">Ce qui se passe ensuite</h2>
            <ol className="mt-5 space-y-5">
              {NEXT_STEPS.map((item, i) => (
                <motion.li
                  key={item.title}
                  initial={reduced ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
                  className="relative flex gap-3.5 pb-5 last:pb-0"
                >
                  {i < NEXT_STEPS.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute left-[17px] top-9 h-full w-px bg-border"
                    />
                  )}
                  <span
                    className={cn(
                      "relative z-10 grid size-9 shrink-0 place-items-center rounded-full",
                      i === 0 ? "bg-success/12 text-success" : "bg-muted text-muted-foreground",
                    )}
                  >
                    <item.icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold">{item.title}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </Card>
        </div>

        {/* ---------------------------- Footer --------------------------- */}
        <div className="mt-10 flex flex-col items-center gap-4 rounded-2xl border border-border bg-card/50 p-7 text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-success" aria-hidden />
              Vos données ne sont jamais revendues
            </span>
            <span className="inline-flex items-center gap-1.5">
              <PhoneCall className="size-4 text-success" aria-hidden />
              Un seul appel, pas de démarchage
            </span>
          </div>

          <Separator className="my-1" />

          <p className="text-sm text-muted-foreground">
            Vous connaissez un propriétaire qui hésite à vendre&nbsp;?
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <Button
              variant="outline"
              onClick={async () => {
                const url = `${window.location.origin}/estimation`;
                try {
                  if (navigator.share) {
                    await navigator.share({
                      title: "Estimation immobilière gratuite",
                      url,
                    });
                    return;
                  }
                  await navigator.clipboard.writeText(url);
                  toast.success("Lien copié dans le presse-papiers");
                } catch {
                  toast.error("Le partage n'a pas pu être ouvert");
                }
              }}
            >
              <Share2 />
              Partager l&apos;estimation gratuite
            </Button>
            <Button asChild variant="ghost">
              <Link href="/">
                Retour à l&apos;accueil
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
