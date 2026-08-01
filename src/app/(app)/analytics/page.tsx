"use client";

import * as React from "react";
import {
  BadgeCheck,
  CalendarCheck,
  Coins,
  Download,
  Inbox,
  Info,
  Timer,
} from "lucide-react";

import { PageBody, PageHeader } from "@/components/app/page-header";
import { KpiCard, KpiCardSkeleton } from "@/components/app/kpi-card";
import {
  ChartFrame,
  SERIES_COLORS,
  type SeriesDef,
} from "@/components/charts/chart-frame";
import {
  BarsChart,
  DonutChart,
  FunnelChart,
  Heatmap,
  TrendChart,
} from "@/components/charts/charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrap,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toaster";
import { useDemoLoad } from "@/hooks/use-demo-load";
import {
  CITY_PERFORMANCE,
  FUNNEL,
  HOURLY_HEATMAP,
  RESPONSE_TIME_BUCKETS,
  SOURCE_BREAKDOWN,
  periodDelta,
  rangeSlice,
  summarise,
} from "@/lib/demo-data";
import { formatCurrency, formatCurrencyCompact, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const RANGES = [
  { value: 7, label: "7 jours" },
  { value: 30, label: "30 jours" },
  { value: 90, label: "90 jours" },
] as const;

const HEATMAP_DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const HEATMAP_HOURS = ["8h", "10h", "12h", "14h", "16h", "18h", "20h", "22h"];

export default function AnalyticsPage() {
  const [range, setRange] = React.useState<number>(30);
  const { data, loading } = useDemoLoad(
    () => ({
      points: rangeSlice(range),
      summary: summarise(rangeSlice(range)),
    }),
    720,
  );

  // Re-fetch look when the range changes: brief skeleton, like a real query.
  const [refreshing, setRefreshing] = React.useState(false);
  React.useEffect(() => {
    setRefreshing(true);
    const timer = setTimeout(() => setRefreshing(false), 420);
    return () => clearTimeout(timer);
  }, [range]);

  const busy = loading || refreshing;
  const points = data?.points ?? [];
  const summary = data?.summary;

  /* -------------------------- Series definitions ------------------------ */

  const funnelSeries: SeriesDef[] = [
    { key: "leads", label: "Leads reçus", color: SERIES_COLORS[0] },
    { key: "qualified", label: "Leads qualifiés", color: SERIES_COLORS[1] },
    { key: "appointments", label: "Rendez-vous", color: SERIES_COLORS[2] },
    { key: "mandates", label: "Mandats signés", color: SERIES_COLORS[3] },
  ];

  const sourceSeries: SeriesDef[] = [
    { key: "leads", label: "Leads générés", color: SERIES_COLORS[0] },
    { key: "mandates", label: "Mandats signés", color: SERIES_COLORS[2] },
  ];

  const citySeries: SeriesDef[] = [
    { key: "leads", label: "Leads", color: SERIES_COLORS[0] },
    { key: "mandates", label: "Mandats", color: SERIES_COLORS[2] },
  ];

  const responseSeries: SeriesDef[] = [
    {
      key: "conversion",
      label: "Taux de transformation",
      color: SERIES_COLORS[0],
      format: (n) => `${n.toFixed(1).replace(".", ",")} %`,
    },
  ];

  const donutSeries: SeriesDef[] = SOURCE_BREAKDOWN.map((item, i) => ({
    key: item.key,
    label: item.source,
    color: SERIES_COLORS[i % SERIES_COLORS.length],
  }));

  const donutData = SOURCE_BREAKDOWN.map((item, i) => ({
    name: item.source,
    value: item.leads,
    color: SERIES_COLORS[i % SERIES_COLORS.length],
  }));

  const totalSourceLeads = SOURCE_BREAKDOWN.reduce((sum, s) => sum + s.leads, 0);

  return (
    <>
      <PageHeader
        title="Analytics"
        description="D'où viennent vos mandats, ce qu'ils coûtent, et où le tunnel perd des propriétaires."
        actions={
          <>
            <div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Période analysée">
              {RANGES.map((option) => (
                <Button
                  key={option.value}
                  variant={range === option.value ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setRange(option.value)}
                  aria-pressed={range === option.value}
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <Button
              variant="outline"
              onClick={() =>
                toast.success("Rapport généré", { description: "Démonstration — aucun fichier créé." })
              }
            >
              <Download />
              Rapport PDF
            </Button>
          </>
        }
      />

      <PageBody>
        {/* ----------------------------- KPIs ---------------------------- */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {busy || !summary ? (
            Array.from({ length: 4 }).map((_, i) => <KpiCardSkeleton key={i} />)
          ) : (
            <>
              <KpiCard
                label="Leads reçus"
                rawValue={summary.leads}
                format={(n) => formatNumber(Math.round(n))}
                delta={periodDelta(range, "leads")}
                icon={Inbox}
                hint="Propriétaires ayant complété le formulaire d'estimation sur la période sélectionnée."
                spark={points.slice(-12).map((p) => p.leads)}
              />
              <KpiCard
                label="Rendez-vous tenus"
                rawValue={summary.appointments}
                format={(n) => formatNumber(Math.round(n))}
                delta={periodDelta(range, "appointments")}
                icon={CalendarCheck}
                hint="Visites d'estimation réellement réalisées, hors annulations."
                spark={points.slice(-12).map((p) => p.appointments)}
              />
              <KpiCard
                label="Coût par lead"
                rawValue={summary.costPerLead}
                format={(n) => formatCurrency(Math.round(n))}
                delta={-8.4}
                lowerIsBetter
                icon={Coins}
                hint="Dépense publicitaire totale divisée par le nombre de leads reçus sur la période."
              />
              <KpiCard
                label="Coût par mandat"
                rawValue={summary.costPerMandate}
                format={(n) => formatCurrency(Math.round(n))}
                delta={-14.2}
                lowerIsBetter
                icon={BadgeCheck}
                hint="Dépense publicitaire totale divisée par le nombre de mandats signés. L'indicateur qui compte réellement."
              />
            </>
          )}
        </div>

        {/* --------------------------- Main trend ------------------------ */}
        {busy ? (
          <ChartSkeleton height={300} />
        ) : (
          <ChartFrame
            title="Progression du tunnel"
            description={`Volume quotidien sur les ${range} derniers jours, du lead reçu au mandat signé.`}
            series={funnelSeries}
            rows={points.map((p) => ({
              label: p.label,
              values: {
                leads: p.leads,
                qualified: p.qualified,
                appointments: p.appointments,
                mandates: p.mandates,
              },
            }))}
            rowLabel="Jour"
          >
            <TrendChart data={points} series={funnelSeries} height={300} />
          </ChartFrame>
        )}

        {/* ------------------------ Sources + donut ---------------------- */}
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          {busy ? (
            <>
              <ChartSkeleton />
              <ChartSkeleton />
            </>
          ) : (
            <>
              <ChartFrame
                title="Performance par source"
                description="Une source qui génère du volume n'est pas forcément celle qui signe."
                series={sourceSeries}
                rows={SOURCE_BREAKDOWN.map((s) => ({
                  label: s.source,
                  values: { leads: s.leads, mandates: s.mandates },
                }))}
                rowLabel="Source"
              >
                <BarsChart
                  data={SOURCE_BREAKDOWN.map((s) => ({
                    label: s.source,
                    leads: s.leads,
                    mandates: s.mandates,
                  }))}
                  series={sourceSeries}
                  layout="horizontal"
                  height={280}
                />
              </ChartFrame>

              <ChartFrame
                title="Répartition des leads"
                description="Part de chaque canal dans le volume total."
                series={donutSeries}
                rows={SOURCE_BREAKDOWN.map((s) => ({
                  label: s.source,
                  values: Object.fromEntries(
                    SOURCE_BREAKDOWN.map((x) => [x.key, x.key === s.key ? s.leads : 0]),
                  ),
                }))}
                rowLabel="Source"
              >
                <DonutChart
                  data={donutData}
                  series={donutSeries}
                  height={280}
                  centerValue={formatNumber(totalSourceLeads)}
                  centerLabel="leads au total"
                />
              </ChartFrame>
            </>
          )}
        </div>

        {/* ---------------------- Funnel + response time ------------------ */}
        <div className="grid gap-5 lg:grid-cols-2">
          {busy ? (
            <>
              <ChartSkeleton />
              <ChartSkeleton />
            </>
          ) : (
            <>
              <Card className="p-5 sm:p-6">
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                  Tunnel de conversion
                </h3>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  Du visiteur du formulaire au mandat signé, sur 90 jours.
                </p>

                <div className="mt-6">
                  <FunnelChart stages={FUNNEL} formatValue={formatNumber} />
                </div>

                <p className="mt-5 flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-[13px] leading-relaxed text-muted-foreground">
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                    La plus grosse fuite se situe entre le démarrage du formulaire et le lead
                    complet&nbsp;: <span className="tnum font-medium text-foreground">66 %</span>{" "}
                    des propriétaires abandonnent avant de laisser leurs coordonnées.
                  </span>
                </p>
              </Card>

              <ChartFrame
                title="Vitesse de réponse et conversion"
                description="Le délai du premier contact est le levier le plus rentable du système."
                series={responseSeries}
                rows={RESPONSE_TIME_BUCKETS.map((b) => ({
                  label: b.bucket,
                  values: { conversion: b.conversion },
                }))}
                rowLabel="Délai de réponse"
              >
                <BarsChart
                  data={RESPONSE_TIME_BUCKETS.map((b) => ({
                    label: b.bucket,
                    conversion: b.conversion,
                  }))}
                  series={responseSeries}
                  height={280}
                  yTickFormatter={(v) => `${v} %`}
                />
              </ChartFrame>
            </>
          )}
        </div>

        {/* ---------------------------- Cities --------------------------- */}
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          {busy ? (
            <>
              <ChartSkeleton />
              <ChartSkeleton />
            </>
          ) : (
            <>
              <ChartFrame
                title="Performance par ville"
                description="Volume et transformation par marché."
                series={citySeries}
                rows={CITY_PERFORMANCE.map((c) => ({
                  label: c.city,
                  values: { leads: c.leads, mandates: c.mandates },
                }))}
                rowLabel="Ville"
              >
                <BarsChart
                  data={CITY_PERFORMANCE.map((c) => ({
                    label: c.city,
                    leads: c.leads,
                    mandates: c.mandates,
                  }))}
                  series={citySeries}
                  layout="horizontal"
                  height={300}
                />
              </ChartFrame>

              <Card className="p-5 sm:p-6">
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                  Quand les propriétaires demandent une estimation
                </h3>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  Densité des demandes par jour et par tranche horaire. Alignez la disponibilité
                  de vos négociateurs sur les zones sombres.
                </p>

                <div className="mt-6">
                  <Heatmap data={HOURLY_HEATMAP} days={HEATMAP_DAYS} hours={HEATMAP_HOURS} />
                </div>
              </Card>
            </>
          )}
        </div>

        {/* ------------------------- Source economics --------------------- */}
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-4 sm:p-6 sm:pb-4">
            <div>
              <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                Économie par canal d&apos;acquisition
              </h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Le tableau que vous ouvrez avant d&apos;arbitrer un budget publicitaire.
              </p>
            </div>
            <Badge variant="neutral">90 derniers jours</Badge>
          </div>

          {busy ? (
            <div className="space-y-3 px-6 pb-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <TableWrap>
              <Table>
                <caption className="sr-only">
                  Coût et rendement de chaque canal d&apos;acquisition
                </caption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead scope="col">Canal</TableHead>
                    <TableHead scope="col" className="text-right">Leads</TableHead>
                    <TableHead scope="col" className="text-right">Investissement</TableHead>
                    <TableHead scope="col" className="text-right">Coût / lead</TableHead>
                    <TableHead scope="col" className="text-right">Mandats</TableHead>
                    <TableHead scope="col" className="text-right">Coût / mandat</TableHead>
                    <TableHead scope="col" className="text-right">Transformation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SOURCE_BREAKDOWN.map((row, i) => {
                    const costPerLead = row.cost / row.leads;
                    const costPerMandate = row.mandates ? row.cost / row.mandates : 0;
                    const conversion = (row.mandates / row.leads) * 100;

                    return (
                      <TableRow key={row.key}>
                        <TableCell>
                          <span className="flex items-center gap-2.5">
                            <span
                              aria-hidden
                              className="size-2.5 shrink-0 rounded-[3px]"
                              style={{ background: SERIES_COLORS[i % SERIES_COLORS.length] }}
                            />
                            <span className="text-[13px] font-medium">{row.source}</span>
                          </span>
                        </TableCell>
                        <TableCell className="tnum text-right">{formatNumber(row.leads)}</TableCell>
                        <TableCell className="tnum text-right">
                          {row.cost ? formatCurrency(row.cost) : "—"}
                        </TableCell>
                        <TableCell className="tnum text-right">
                          {row.cost ? formatCurrency(Math.round(costPerLead)) : "—"}
                        </TableCell>
                        <TableCell className="tnum text-right">{row.mandates}</TableCell>
                        <TableCell className="tnum text-right font-medium">
                          {costPerMandate ? formatCurrency(Math.round(costPerMandate)) : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={cn(
                              "tnum inline-flex rounded-md px-1.5 py-0.5 text-xs font-medium",
                              conversion >= 15
                                ? "bg-success/12 text-success"
                                : conversion >= 8
                                  ? "bg-warning/15 text-warning"
                                  : "bg-muted text-muted-foreground",
                            )}
                          >
                            {conversion.toFixed(1).replace(".", ",")} %
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableWrap>
          )}

          <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground sm:px-6">
            Les canaux « Recommandation » et « Direct » n&apos;ont pas de coût média direct — leur
            valeur réelle inclut le temps commercial investi.
          </p>
        </Card>

        {/* -------------------------- Spend summary ----------------------- */}
        {!busy && summary ? (
          <Card className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div>
              <p className="text-[13px] text-muted-foreground">
                Investissement publicitaire sur la période
              </p>
              <p className="tnum mt-1 text-2xl font-semibold tracking-[-0.02em]">
                {formatCurrency(summary.spend)}
              </p>
            </div>
            <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
              <Timer className="size-4" aria-hidden />
              Pour {formatNumber(summary.mandates)} mandats signés — soit{" "}
              <span className="tnum font-medium text-foreground">
                {formatCurrencyCompact(summary.costPerMandate)}
              </span>{" "}
              par mandat
            </div>
          </Card>
        ) : null}
      </PageBody>
    </>
  );
}

/* ------------------------------------------------------------------ */

function ChartSkeleton({ height = 260 }: { height?: number }) {
  return (
    <Card className="p-5 sm:p-6">
      <Skeleton className="h-4 w-52" />
      <Skeleton className="mt-2 h-3.5 w-72 max-w-full" />
      <Skeleton className="mt-6 w-full" style={{ height }} />
      <div className="mt-5 flex gap-4 border-t border-border pt-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-3 w-24" />
        ))}
      </div>
    </Card>
  );
}
