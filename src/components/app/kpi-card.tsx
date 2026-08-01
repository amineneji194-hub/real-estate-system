"use client";

import * as React from "react";
import { HelpCircle } from "lucide-react";

import { DeltaBadge } from "@/components/charts/chart-frame";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { InfoTip } from "@/components/ui/tooltip";
import { CountUp } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/**
 * A stat tile, not a chart: one number does the work. The sparkline is a
 * silent supporting mark — no axes, no labels, no tooltip.
 */
export function KpiCard({
  label,
  value,
  rawValue,
  format,
  delta,
  lowerIsBetter,
  hint,
  spark,
  icon: Icon,
  className,
}: {
  label: string;
  value?: string;
  /** When given, the figure counts up on first paint. */
  rawValue?: number;
  format?: (n: number) => string;
  delta?: number;
  /** Set for cost metrics so a downward trend reads as a win, not a loss. */
  lowerIsBetter?: boolean;
  hint?: string;
  spark?: number[];
  icon?: React.ElementType;
  className?: string;
}) {
  return (
    <Card className={cn("relative overflow-hidden p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
          {hint ? (
            <InfoTip label={hint}>
              <button
                type="button"
                className="rounded text-muted-foreground/70 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={`À propos de : ${label}`}
              >
                <HelpCircle className="size-3.5" />
              </button>
            </InfoTip>
          ) : null}
        </div>

        {Icon ? (
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
            <Icon className="size-4" aria-hidden />
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
        <span className="tnum text-[28px] font-semibold leading-none tracking-[-0.03em]">
          {rawValue !== undefined && format ? (
            <CountUp value={rawValue} format={format} />
          ) : (
            value
          )}
        </span>
        {delta !== undefined ? (
          <DeltaBadge value={delta} lowerIsBetter={lowerIsBetter} />
        ) : null}
      </div>

      {spark?.length ? <Sparkline points={spark} className="mt-4" /> : null}
    </Card>
  );
}

function Sparkline({ points, className }: { points: number[]; className?: string }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;

  const path = points
    .map((v, i) => {
      const x = (i / (points.length - 1)) * 100;
      const y = 24 - ((v - min) / span) * 20;
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <svg
      viewBox="0 0 100 26"
      preserveAspectRatio="none"
      className={cn("h-7 w-full", className)}
      aria-hidden
    >
      <path
        d={path}
        fill="none"
        stroke="var(--chart-1)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function KpiCardSkeleton() {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="size-8 rounded-lg" />
      </div>
      <Skeleton className="mt-4 h-7 w-24" />
      <Skeleton className="mt-4 h-7 w-full" />
    </Card>
  );
}
