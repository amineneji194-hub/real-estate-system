"use client";

import * as React from "react";
import { FlaskConical, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Persistent, honest labelling: every figure inside the product shell comes
 * from a fabricated dataset. Dismissal is per-session only — reload and the
 * disclosure comes back.
 */
export function DemoBanner({ className }: { className?: string }) {
  const [dismissed, setDismissed] = React.useState(false);

  if (dismissed) return null;

  return (
    <div
      role="status"
      className={cn(
        "flex items-center gap-3 border-b border-warning/25 bg-warning/[0.09] px-4 py-2 text-[13px] text-foreground sm:px-6",
        className,
      )}
    >
      <FlaskConical className="size-4 shrink-0 text-warning" aria-hidden />
      <p className="min-w-0 flex-1">
        <span className="font-semibold">Environnement de démonstration.</span>{" "}
        <span className="text-muted-foreground">
          Les leads, conversations, montants et statistiques affichés sont fictifs et
          générés automatiquement. Aucune donnée client réelle n&apos;est présente.
        </span>
      </p>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setDismissed(true)}
        aria-label="Masquer l'avertissement de démonstration"
        className="shrink-0 text-muted-foreground"
      >
        <X />
      </Button>
    </div>
  );
}

/** Inline chip for a single fabricated figure or table. */
export function DemoChip({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-warning/30 bg-warning/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warning",
        className,
      )}
    >
      <FlaskConical className="size-2.5" aria-hidden />
      Démo
    </span>
  );
}
