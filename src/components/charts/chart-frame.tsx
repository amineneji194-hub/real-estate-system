"use client";

import * as React from "react";
import { Table2, TrendingDown, TrendingUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrap,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

/** Fixed categorical order. Never cycled, never reordered by rank. */
export const SERIES_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
] as const;

export interface SeriesDef {
  key: string;
  label: string;
  color: string;
  /** Formatter for values of this series in tooltips and the table view. */
  format?: (value: number) => string;
}

/* ------------------------------------------------------------------ */
/*  Legend — always present for ≥ 2 series                             */
/* ------------------------------------------------------------------ */

export function ChartLegend({
  series,
  className,
}: {
  series: SeriesDef[];
  className?: string;
}) {
  if (series.length < 2) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5", className)}>
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-[3px]"
            style={{ background: s.color }}
          />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/*  Tooltip                                                            */
/* ------------------------------------------------------------------ */

interface TooltipPayloadItem {
  dataKey?: string | number;
  name?: string | number;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
}

export function ChartTooltip({
  active,
  payload,
  label,
  series,
  labelFormatter,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
  series: SeriesDef[];
  labelFormatter?: (label: string | number) => string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="pointer-events-none min-w-40 rounded-lg border border-border bg-popover p-3 shadow-elevated">
      <p className="mb-2 text-xs font-medium text-foreground">
        {labelFormatter ? labelFormatter(label ?? "") : label}
      </p>
      <ul className="space-y-1.5">
        {payload.map((item) => {
          const def = series.find((s) => s.key === item.dataKey);
          const value = typeof item.value === "number" ? item.value : Number(item.value ?? 0);
          return (
            <li key={String(item.dataKey)} className="flex items-center gap-2 text-xs">
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-[3px]"
                style={{ background: def?.color ?? item.color }}
              />
              {/* Label stays in muted ink; the swatch carries identity. */}
              <span className="flex-1 text-muted-foreground">{def?.label ?? item.name}</span>
              <span className="tnum font-medium text-foreground">
                {def?.format ? def.format(value) : value.toLocaleString("fr-TN")}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Frame                                                              */
/* ------------------------------------------------------------------ */

export function DeltaBadge({
  value,
  lowerIsBetter = false,
  className,
}: {
  value: number;
  /**
   * For cost metrics — cost per lead, cost per mandate — a fall is a win.
   * The arrow still follows the number; only the colour follows the meaning.
   */
  lowerIsBetter?: boolean;
  className?: string;
}) {
  const rising = value >= 0;
  const good = lowerIsBetter ? !rising : rising;
  const Icon = rising ? TrendingUp : TrendingDown;

  return (
    <span
      className={cn(
        "tnum inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium",
        good ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive",
        className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {rising ? "+" : "−"}
      {Math.abs(value).toFixed(1).replace(".", ",")} %
      <span className="sr-only">
        {rising ? "en hausse" : "en baisse"} par rapport à la période précédente,{" "}
        {good ? "évolution favorable" : "évolution défavorable"}
      </span>
    </span>
  );
}

/**
 * Wraps every chart in the product: title, description, legend, and a
 * table view. The table is not decoration — several series sit under 3:1
 * against the light surface, so an equivalent non-visual reading is
 * required, and it doubles as the screen-reader path.
 */
export function ChartFrame({
  title,
  description,
  action,
  series,
  rows,
  rowLabel = "Période",
  children,
  className,
  contentClassName,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  series: SeriesDef[];
  /** Same data the chart renders, for the table view. */
  rows?: { label: string; values: Record<string, number> }[];
  rowLabel?: string;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  const [showTable, setShowTable] = React.useState(false);
  const titleId = React.useId();

  return (
    <Card className={cn("flex flex-col overflow-hidden", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-4 sm:p-6 sm:pb-4">
        <div className="min-w-0">
          <h3 id={titleId} className="text-[15px] font-semibold tracking-[-0.01em]">
            {title}
          </h3>
          {description ? (
            <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {action}
          {rows?.length ? (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowTable((v) => !v)}
              aria-pressed={showTable}
              aria-label={showTable ? "Afficher le graphique" : "Afficher les données en tableau"}
              className={cn("text-muted-foreground", showTable && "bg-accent text-foreground")}
            >
              <Table2 />
            </Button>
          ) : null}
        </div>
      </div>

      <div className={cn("flex-1 px-2 pb-2 sm:px-3 sm:pb-3", contentClassName)}>
        {showTable && rows?.length ? (
          <TableWrap className="max-h-80 overflow-y-auto rounded-lg border border-border">
            <Table>
              <caption className="sr-only">{title} — données détaillées</caption>
              <TableHeader className="sticky top-0 bg-card">
                <TableRow>
                  <TableHead scope="col">{rowLabel}</TableHead>
                  {series.map((s) => (
                    <TableHead key={s.key} scope="col" className="text-right">
                      {s.label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.label}>
                    <TableCell className="font-medium">{row.label}</TableCell>
                    {series.map((s) => (
                      <TableCell key={s.key} className="tnum text-right">
                        {s.format
                          ? s.format(row.values[s.key] ?? 0)
                          : (row.values[s.key] ?? 0).toLocaleString("fr-TN")}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableWrap>
        ) : (
          children
        )}
      </div>

      {series.length > 1 ? (
        <div className="border-t border-border px-5 py-3 sm:px-6">
          <ChartLegend series={series} />
        </div>
      ) : null}
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared Recharts styling constants                                  */
/* ------------------------------------------------------------------ */

export const AXIS_PROPS = {
  stroke: "var(--border)",
  tick: { fill: "var(--muted-foreground)", fontSize: 11 },
  tickLine: false,
  axisLine: false,
} as const;

export const GRID_PROPS = {
  stroke: "var(--border)",
  strokeDasharray: "3 3",
  vertical: false,
} as const;
