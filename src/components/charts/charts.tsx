"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  AXIS_PROPS,
  ChartTooltip,
  GRID_PROPS,
  type SeriesDef,
} from "@/components/charts/chart-frame";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Trend — area/line over time                                        */
/* ------------------------------------------------------------------ */

export function TrendChart({
  data,
  series,
  height = 260,
  xKey = "label",
  variant = "area",
  yTickFormatter,
}: {
  /** Any row shape works — the series keys select the plotted fields. */
  data: readonly object[];
  series: SeriesDef[];
  height?: number;
  xKey?: string;
  variant?: "area" | "line";
  yTickFormatter?: (value: number) => string;
}) {
  const gradientId = React.useId();

  const Chart = variant === "area" ? AreaChart : LineChart;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <Chart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`${gradientId}-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>

        <CartesianGrid {...GRID_PROPS} />
        <XAxis dataKey={xKey} {...AXIS_PROPS} minTickGap={28} dy={6} />
        <YAxis {...AXIS_PROPS} width={44} tickFormatter={yTickFormatter} />

        {/* Crosshair + tooltip ship by default on time series. */}
        <Tooltip
          cursor={{ stroke: "var(--muted-foreground)", strokeWidth: 1, strokeDasharray: "4 4" }}
          content={<ChartTooltip series={series} />}
        />

        {series.map((s, i) =>
          variant === "area" ? (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              stroke={s.color}
              strokeWidth={2}
              fill={`url(#${gradientId}-${i})`}
              // 2px surface ring keeps overlapping marks separable.
              activeDot={{ r: 4.5, strokeWidth: 2, stroke: "var(--card)" }}
              dot={false}
            />
          ) : (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              stroke={s.color}
              strokeWidth={2}
              activeDot={{ r: 4.5, strokeWidth: 2, stroke: "var(--card)" }}
              dot={false}
            />
          ),
        )}
      </Chart>
    </ResponsiveContainer>
  );
}

/* ------------------------------------------------------------------ */
/*  Bars — magnitude comparison                                        */
/* ------------------------------------------------------------------ */

export function BarsChart({
  data,
  series,
  height = 260,
  xKey = "label",
  layout = "vertical",
  yTickFormatter,
}: {
  /** Any row shape works — the series keys select the plotted fields. */
  data: readonly object[];
  series: SeriesDef[];
  height?: number;
  xKey?: string;
  /** "vertical" = upright bars; "horizontal" = bars running left→right. */
  layout?: "vertical" | "horizontal";
  yTickFormatter?: (value: number) => string;
}) {
  const horizontal = layout === "horizontal";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout={horizontal ? "vertical" : "horizontal"}
        margin={{ top: 8, right: 16, left: horizontal ? 8 : 4, bottom: 4 }}
        barGap={2}
      >
        <CartesianGrid {...GRID_PROPS} vertical={horizontal} horizontal={!horizontal} />

        {horizontal ? (
          <>
            <XAxis type="number" {...AXIS_PROPS} tickFormatter={yTickFormatter} />
            <YAxis type="category" dataKey={xKey} {...AXIS_PROPS} width={96} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} {...AXIS_PROPS} dy={6} minTickGap={16} />
            <YAxis {...AXIS_PROPS} width={44} tickFormatter={yTickFormatter} />
          </>
        )}

        <Tooltip
          cursor={{ fill: "var(--muted)", opacity: 0.45 }}
          content={<ChartTooltip series={series} />}
        />

        {series.map((s) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            fill={s.color}
            // 4px rounded data-end, square against the baseline.
            radius={horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            maxBarSize={horizontal ? 18 : 34}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ------------------------------------------------------------------ */
/*  Donut — part-to-whole, ≤ 6 slices                                  */
/* ------------------------------------------------------------------ */

export function DonutChart({
  data,
  series,
  height = 240,
  centerLabel,
  centerValue,
}: {
  data: { name: string; value: number; color: string }[];
  series: SeriesDef[];
  height?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  return (
    <div className="relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="62%"
            outerRadius="88%"
            // 2px surface gap between adjacent fills.
            paddingAngle={2}
            stroke="var(--card)"
            strokeWidth={2}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip series={series} />} />
        </PieChart>
      </ResponsiveContainer>

      {centerValue ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="tnum text-2xl font-semibold tracking-[-0.02em]">{centerValue}</span>
          {centerLabel ? (
            <span className="mt-0.5 text-xs text-muted-foreground">{centerLabel}</span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Funnel — stage-to-stage drop-off                                   */
/* ------------------------------------------------------------------ */

export function FunnelChart({
  stages,
  formatValue = (n: number) => n.toLocaleString("fr-TN"),
}: {
  stages: { stage: string; value: number; hint?: string }[];
  formatValue?: (value: number) => string;
}) {
  const max = stages[0]?.value || 1;

  return (
    <ol className="space-y-2.5">
      {stages.map((stage, i) => {
        // Proportional, but floored so the deepest stages still read as bars
        // rather than as slivers — a 1.7 % stage is the one you most need to see.
        const width = Math.max(6, (stage.value / max) * 100);
        const previous = i > 0 ? stages[i - 1].value : null;
        const dropRate = previous ? ((previous - stage.value) / previous) * 100 : null;

        return (
          <li key={stage.stage}>
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="min-w-0 truncate font-medium">{stage.stage}</span>
              <span className="flex shrink-0 items-baseline gap-2">
                <span className="tnum font-semibold">{formatValue(stage.value)}</span>
                {dropRate !== null && (
                  <span className="tnum text-xs text-muted-foreground">
                    −{dropRate.toFixed(0)} %
                  </span>
                )}
              </span>
            </div>

            <div className="mt-1.5 h-7 w-full overflow-hidden rounded-md bg-muted/60">
              <div
                className="flex h-full items-center rounded-md px-2.5 transition-[width] duration-700 ease-out"
                style={{
                  width: `${width}%`,
                  // Single-hue sequential ramp: dark at the top of the funnel,
                  // progressively lighter as volume falls.
                  background: `color-mix(in oklch, var(--chart-1) ${100 - i * 12}%, var(--card))`,
                }}
              >
                {stage.hint && width > 34 ? (
                  <span className="truncate text-[11px] font-medium text-white/90">
                    {stage.hint}
                  </span>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/*  Heatmap — day × hour density                                       */
/* ------------------------------------------------------------------ */

export function Heatmap({
  data,
  days,
  hours,
  className,
}: {
  data: { day: string; hour: string; value: number }[];
  days: string[];
  hours: string[];
  className?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const lookup = new Map(data.map((d) => [`${d.day}|${d.hour}`, d.value]));

  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full min-w-[420px] border-separate border-spacing-[3px]">
        <caption className="sr-only">
          Densité des demandes d&apos;estimation par jour et par tranche horaire
        </caption>
        <thead>
          <tr>
            <th className="w-10" />
            {hours.map((hour) => (
              <th
                key={hour}
                scope="col"
                className="pb-1 text-center text-[10px] font-medium text-muted-foreground"
              >
                {hour}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day}>
              <th
                scope="row"
                className="pr-2 text-right text-[10px] font-medium text-muted-foreground"
              >
                {day}
              </th>
              {hours.map((hour) => {
                const value = lookup.get(`${day}|${hour}`) ?? 0;
                const intensity = value / max;
                return (
                  <td key={hour} className="p-0">
                    <div
                      className="group relative h-7 rounded-[4px] transition-transform hover:scale-110"
                      style={{
                        // Sequential: one hue, light → dark.
                        background: `color-mix(in oklch, var(--chart-1) ${Math.round(
                          8 + intensity * 82,
                        )}%, var(--muted))`,
                      }}
                      title={`${day} ${hour} — ${value} demandes`}
                    >
                      <span className="sr-only">
                        {day} {hour} : {value} demandes
                      </span>
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-3 flex items-center justify-end gap-2 text-[10px] text-muted-foreground">
        <span>Moins</span>
        {[10, 30, 50, 70, 90].map((step) => (
          <span
            key={step}
            aria-hidden
            className="size-3 rounded-[3px]"
            style={{
              background: `color-mix(in oklch, var(--chart-1) ${step}%, var(--muted))`,
            }}
          />
        ))}
        <span>Plus</span>
      </div>
    </div>
  );
}
