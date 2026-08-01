"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  MessageCircle,
  Search,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatCurrencyCompact } from "@/lib/format";

/**
 * A miniature, non-interactive rendering of the real CRM — deliberately not
 * a screenshot. It stays crisp at any resolution, themes correctly, and
 * costs no image bytes. Values are fabricated demo values.
 */

const ROWS = [
  { name: "Sarra Ben Salah", city: "La Marsa · Villa", value: 1_240_000, score: 92, status: "Mandat signé", tone: "success" as const },
  { name: "Karim Trabelsi", city: "Ennasr 2 · Appartement", value: 385_000, score: 78, status: "Rendez-vous", tone: "default" as const },
  { name: "Ines Jelassi", city: "Sahloul · Duplex", value: 520_000, score: 71, status: "Qualifié", tone: "warning" as const },
  { name: "Walid Mansouri", city: "Gammarth · Terrain", value: 940_000, score: 66, status: "Contacté", tone: "outline" as const },
  { name: "Dorra Khelifi", city: "Hammamet · Villa", value: 780_000, score: 61, status: "Nouveau", tone: "default" as const },
];

const SPARK = [18, 24, 21, 32, 29, 41, 38, 52, 49, 63, 58, 74];

function Sparkline() {
  const max = Math.max(...SPARK);
  const points = SPARK.map((v, i) => {
    const x = (i / (SPARK.length - 1)) * 100;
    const y = 32 - (v / max) * 28;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg viewBox="0 0 100 34" preserveAspectRatio="none" className="h-9 w-full" aria-hidden>
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,34 ${points} 100,34`} fill="url(#spark-fill)" />
      <motion.polyline
        points={points}
        fill="none"
        stroke="var(--chart-1)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
      />
    </svg>
  );
}

function MiniStat({
  label,
  value,
  delta,
  icon: Icon,
}: {
  label: string;
  value: string;
  delta: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        <Icon className="size-3" aria-hidden />
        {label}
      </div>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span className="tnum text-lg font-semibold tracking-[-0.02em]">{value}</span>
        <span className="tnum inline-flex items-center text-[10px] font-medium text-success">
          <ArrowUpRight className="size-2.5" aria-hidden />
          {delta}
        </span>
      </div>
    </div>
  );
}

export function HeroPreview({ className }: { className?: string }) {
  const reduced = useReducedMotion();

  return (
    <div
      className={cn("relative", className)}
      role="img"
      aria-label="Aperçu de l'interface Estate Growth System : tableau de bord des leads vendeurs avec score d'intention, valeur estimée et statut de conversion. Données de démonstration."
    >
      {/* Ambient glow behind the frame */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-12 -top-16 bottom-0 -z-10 opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(45% 45% at 50% 25%, var(--surface-glow), transparent 70%)",
        }}
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-elevated">
        {/* Window chrome */}
        <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="size-2.5 rounded-full bg-foreground/15" />
          </span>
          <div className="mx-auto flex items-center gap-1.5 rounded-md bg-background/70 px-2.5 py-1 text-[10px] text-muted-foreground ring-hairline">
            <Search className="size-2.5" aria-hidden />
            app.estategrowth.tn/pipeline
          </div>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:gap-5 sm:p-5">
          <div className="min-w-0">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-semibold">Pipeline vendeurs</p>
                <p className="text-[11px] text-muted-foreground">64 leads · 30 derniers jours</p>
              </div>
              <Badge variant="success" className="text-[10px]">
                <BadgeCheck />
                Temps de réponse 4 min
              </Badge>
            </div>

            <ul className="space-y-1.5">
              {ROWS.map((row, i) => (
                <motion.li
                  key={row.name}
                  initial={reduced ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45, delay: 0.35 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center gap-3 rounded-lg border border-border/70 bg-background/60 px-3 py-2"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                    {row.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-medium">{row.name}</span>
                    <span className="block truncate text-[10px] text-muted-foreground">{row.city}</span>
                  </span>

                  <span className="tnum hidden text-[11px] font-medium text-muted-foreground sm:block">
                    {formatCurrencyCompact(row.value)}
                  </span>

                  <span className="flex w-14 items-center gap-1.5">
                    <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                      <motion.span
                        className="block h-full rounded-full bg-chart-1"
                        initial={reduced ? false : { width: 0 }}
                        animate={{ width: `${row.score}%` }}
                        transition={{ duration: 0.8, delay: 0.6 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </span>
                    <span className="tnum text-[10px] font-semibold tabular-nums">{row.score}</span>
                  </span>

                  <Badge variant={row.tone} className="hidden shrink-0 text-[9px] md:inline-flex">
                    {row.status}
                  </Badge>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="grid gap-2.5 sm:w-40">
            <MiniStat label="Leads / mois" value="312" delta="38 %" icon={Sparkles} />
            <MiniStat label="Rendez-vous" value="87" delta="24 %" icon={CalendarCheck} />
            <MiniStat label="Mandats" value="31" delta="41 %" icon={BadgeCheck} />
            <div className="rounded-lg border border-border bg-card p-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                Croissance
              </p>
              <Sparkline />
            </div>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp automation proof-point */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 14, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -bottom-6 -left-3 hidden w-60 rounded-xl border border-border bg-card p-3 shadow-elevated sm:block lg:-left-10"
      >
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-full bg-success/12 text-success">
            <MessageCircle className="size-3.5" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold leading-tight">Relance automatique</p>
            <p className="text-[10px] text-muted-foreground">envoyée 90 s après le formulaire</p>
          </div>
        </div>
        <p className="mt-2 rounded-lg bg-muted px-2.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
          « Bonjour Sarra, votre estimation pour la villa à La Marsa est prête. Quel créneau vous
          arrange&nbsp;? »
        </p>
      </motion.div>
    </div>
  );
}
