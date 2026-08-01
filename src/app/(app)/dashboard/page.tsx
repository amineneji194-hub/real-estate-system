"use client";

import * as React from "react";
import {
  ArrowUpDown,
  BadgeCheck,
  CalendarDays,
  Columns3,
  Download,
  Inbox,
  ListFilter,
  Rows3,
  Search,
  Timer,
  TrendingUp,
  Users,
  X,
} from "lucide-react";

import { PageBody, PageHeader } from "@/components/app/page-header";
import { KpiCard, KpiCardSkeleton } from "@/components/app/kpi-card";
import { LeadDetailDialog, ScoreDial } from "@/components/app/lead-detail";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  LEADS,
  PROPERTY_META,
  SOURCE_META,
  STATUS_META,
  TEAM,
  type Lead,
  type LeadStatus,
} from "@/lib/demo-data";
import { formatCurrency, formatCurrencyCompact, formatRelative, initials } from "@/lib/format";
import { cn } from "@/lib/utils";

type SortKey = "createdAt" | "score" | "estimatedValue" | "fullName";

const PIPELINE_ORDER: LeadStatus[] = ["nouveau", "contacte", "qualifie", "rdv", "mandat"];

export default function DashboardPage() {
  const { data, loading } = useDemoLoad(() => LEADS, 700);

  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<LeadStatus | "all">("all");
  const [source, setSource] = React.useState<string>("all");
  const [assignee, setAssignee] = React.useState<string>("all");
  const [sort, setSort] = React.useState<SortKey>("createdAt");
  const [view, setView] = React.useState<"table" | "board">("table");
  const [selected, setSelected] = React.useState<Lead | null>(null);

  const leads = data ?? [];

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();

    const result = leads.filter((lead) => {
      if (status !== "all" && lead.status !== status) return false;
      if (source !== "all" && lead.source !== source) return false;
      if (assignee !== "all" && lead.assignedTo !== assignee) return false;
      if (!needle) return true;

      return (
        lead.fullName.toLowerCase().includes(needle) ||
        lead.city.toLowerCase().includes(needle) ||
        lead.district.toLowerCase().includes(needle) ||
        lead.reference.toLowerCase().includes(needle) ||
        lead.phone.includes(needle)
      );
    });

    return result.sort((a, b) => {
      switch (sort) {
        case "score":
          return b.score - a.score;
        case "estimatedValue":
          return b.estimatedValue - a.estimatedValue;
        case "fullName":
          return a.fullName.localeCompare(b.fullName, "fr");
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [leads, query, status, source, assignee, sort]);

  const activeFilters =
    (status !== "all" ? 1 : 0) + (source !== "all" ? 1 : 0) + (assignee !== "all" ? 1 : 0);

  const kpis = React.useMemo(() => {
    if (!leads.length) return null;

    const mandates = leads.filter((l) => l.status === "mandat");
    const pipelineValue = leads
      .filter((l) => l.status !== "perdu" && l.status !== "mandat")
      .reduce((sum, l) => sum + l.estimatedValue, 0);
    const hot = leads.filter((l) => l.score >= 75 && l.status !== "perdu" && l.status !== "mandat");

    return {
      total: leads.length,
      pipelineValue,
      hot: hot.length,
      conversion: (mandates.length / leads.length) * 100,
    };
  }, [leads]);

  function resetFilters() {
    setStatus("all");
    setSource("all");
    setAssignee("all");
    setQuery("");
  }

  return (
    <>
      <PageHeader
        title="Pipeline vendeurs"
        description="Tous les propriétaires ayant demandé une estimation, triés par intention de vente. Travaillez la liste du haut vers le bas."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                toast.success("Export préparé", {
                  description: `${filtered.length} leads — démonstration, aucun fichier généré.`,
                })
              }
            >
              <Download />
              Exporter
            </Button>
            <Button onClick={() => toast.success("Formulaire de saisie", { description: "Démonstration." })}>
              <Users />
              Ajouter un lead
            </Button>
          </>
        }
      />

      <PageBody>
        {/* ----------------------------- KPIs ---------------------------- */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {loading || !kpis ? (
            Array.from({ length: 4 }).map((_, i) => <KpiCardSkeleton key={i} />)
          ) : (
            <>
              <KpiCard
                label="Leads dans le pipeline"
                rawValue={kpis.total}
                format={(n) => Math.round(n).toString()}
                delta={18.4}
                icon={Inbox}
                hint="Nombre total de propriétaires ayant complété le formulaire d'estimation sur la période."
                spark={[24, 28, 26, 34, 31, 42, 46, 51, 49, 58, 61, 64]}
              />
              <KpiCard
                label="Valeur du pipeline"
                rawValue={kpis.pipelineValue}
                format={formatCurrencyCompact}
                delta={24.1}
                icon={TrendingUp}
                hint="Somme des valeurs estimées des biens encore en cours de traitement, hors mandats signés et leads perdus."
              />
              <KpiCard
                label="Leads à fort potentiel"
                rawValue={kpis.hot}
                format={(n) => Math.round(n).toString()}
                delta={11.2}
                icon={BadgeCheck}
                hint="Leads dont le score d'intention est supérieur ou égal à 75, encore ouverts."
              />
              <KpiCard
                label="Taux de transformation"
                rawValue={kpis.conversion}
                format={(n) => `${n.toFixed(1).replace(".", ",")} %`}
                delta={-2.3}
                icon={Timer}
                hint="Part des leads transformés en mandat de vente signé."
              />
            </>
          )}
        </div>

        {/* ---------------------------- Filters -------------------------- */}
        <Card className="p-3 sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nom, quartier, référence ou téléphone…"
                aria-label="Rechercher dans les leads"
                className="h-10 pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select value={status} onValueChange={(v) => setStatus(v as LeadStatus | "all")}>
                <SelectTrigger className="h-10 w-auto min-w-36" aria-label="Filtrer par statut">
                  <ListFilter className="size-4 text-muted-foreground" aria-hidden />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  {(Object.keys(STATUS_META) as LeadStatus[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {STATUS_META[key].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={source} onValueChange={setSource}>
                <SelectTrigger className="h-10 w-auto min-w-32" aria-label="Filtrer par source">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les sources</SelectItem>
                  {Object.entries(SOURCE_META).map(([key, meta]) => (
                    <SelectItem key={key} value={key}>
                      {meta.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={assignee} onValueChange={setAssignee}>
                <SelectTrigger className="h-10 w-auto min-w-36" aria-label="Filtrer par négociateur">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toute l&apos;équipe</SelectItem>
                  {TEAM.filter((m) => m.active).map((member) => (
                    <SelectItem key={member.id} value={member.name}>
                      {member.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                <SelectTrigger className="h-10 w-auto min-w-36" aria-label="Trier">
                  <ArrowUpDown className="size-4 text-muted-foreground" aria-hidden />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt">Plus récents</SelectItem>
                  <SelectItem value="score">Score le plus élevé</SelectItem>
                  <SelectItem value="estimatedValue">Valeur du bien</SelectItem>
                  <SelectItem value="fullName">Nom (A → Z)</SelectItem>
                </SelectContent>
              </Select>

              {activeFilters > 0 || query ? (
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  <X />
                  Réinitialiser
                </Button>
              ) : null}

              <div className="ml-auto flex rounded-lg border border-border p-0.5">
                <Button
                  variant={view === "table" ? "secondary" : "ghost"}
                  size="icon-sm"
                  onClick={() => setView("table")}
                  aria-pressed={view === "table"}
                  aria-label="Vue tableau"
                >
                  <Rows3 />
                </Button>
                <Button
                  variant={view === "board" ? "secondary" : "ghost"}
                  size="icon-sm"
                  onClick={() => setView("board")}
                  aria-pressed={view === "board"}
                  aria-label="Vue pipeline"
                >
                  <Columns3 />
                </Button>
              </div>
            </div>
          </div>

          {/* A <div>, not a <p>: the skeleton below is a block element and the
              parser would otherwise auto-close a paragraph around it. */}
          <div className="mt-3 text-xs text-muted-foreground" aria-live="polite">
            {loading ? (
              <Skeleton className="h-3.5 w-40" />
            ) : (
              <p>
                <span className="tnum font-medium text-foreground">{filtered.length}</span> lead
                {filtered.length > 1 ? "s" : ""} affiché{filtered.length > 1 ? "s" : ""} sur{" "}
                <span className="tnum">{leads.length}</span>
              </p>
            )}
          </div>
        </Card>

        {/* ----------------------------- Data ---------------------------- */}
        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState onReset={resetFilters} />
        ) : view === "table" ? (
          <LeadTable leads={filtered} onSelect={setSelected} />
        ) : (
          <LeadBoard leads={filtered} onSelect={setSelected} />
        )}
      </PageBody>

      <LeadDetailDialog
        lead={selected}
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Table view                                                         */
/* ------------------------------------------------------------------ */

function LeadTable({ leads, onSelect }: { leads: Lead[]; onSelect: (lead: Lead) => void }) {
  return (
    <Card className="overflow-hidden">
      <TableWrap>
        <Table>
          <caption className="sr-only">
            Liste des leads vendeurs. Activez une ligne pour ouvrir la fiche détaillée.
          </caption>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead scope="col">Propriétaire</TableHead>
              <TableHead scope="col">Bien</TableHead>
              <TableHead scope="col" className="text-right">
                Valeur estimée
              </TableHead>
              <TableHead scope="col" className="text-center">
                Score
              </TableHead>
              <TableHead scope="col">Statut</TableHead>
              <TableHead scope="col">Négociateur</TableHead>
              <TableHead scope="col" className="text-right">
                Reçu
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {leads.map((lead) => {
              const status = STATUS_META[lead.status];
              return (
                <TableRow
                  key={lead.id}
                  tabIndex={0}
                  role="button"
                  onClick={() => onSelect(lead)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(lead);
                    }
                  }}
                  className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  aria-label={`Ouvrir la fiche de ${lead.fullName}`}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">
                        {initials(lead.fullName)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium">{lead.fullName}</p>
                        <p className="tnum truncate text-xs text-muted-foreground">
                          {lead.reference} · {SOURCE_META[lead.source].label}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <p className="whitespace-nowrap text-[13px]">
                      {PROPERTY_META[lead.propertyType].label}
                      {lead.rooms ? ` · S+${lead.rooms}` : ""}
                    </p>
                    <p className="tnum whitespace-nowrap text-xs text-muted-foreground">
                      {lead.surface} m² · {lead.district}
                    </p>
                  </TableCell>

                  <TableCell className="tnum whitespace-nowrap text-right text-[13px] font-medium">
                    {formatCurrency(lead.estimatedValue)}
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-center">
                      <ScoreDial score={lead.score} className="size-10" />
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant={status.badge} className="whitespace-nowrap">
                      <span className={cn("size-1.5 rounded-full", status.dot)} aria-hidden />
                      {status.label}
                    </Badge>
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-[13px] text-muted-foreground">
                    {lead.assignedTo}
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-right text-xs text-muted-foreground">
                    {formatRelative(lead.createdAt)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableWrap>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Board view                                                         */
/* ------------------------------------------------------------------ */

function LeadBoard({ leads, onSelect }: { leads: Lead[]; onSelect: (lead: Lead) => void }) {
  const columns = PIPELINE_ORDER.map((key) => ({
    key,
    meta: STATUS_META[key],
    items: leads.filter((l) => l.status === key),
  }));

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex min-w-max gap-4">
        {columns.map((column) => {
          const value = column.items.reduce((sum, l) => sum + l.estimatedValue, 0);

          return (
            <section key={column.key} className="w-72 shrink-0" aria-label={column.meta.label}>
              <div className="mb-3 flex items-center gap-2 px-1">
                <span className={cn("size-2 rounded-full", column.meta.dot)} aria-hidden />
                <h3 className="text-[13px] font-semibold">{column.meta.label}</h3>
                <span className="tnum ml-auto rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                  {column.items.length}
                </span>
              </div>

              <p className="tnum mb-3 px-1 text-xs text-muted-foreground">
                {formatCurrencyCompact(value)} de valeur
              </p>

              <div className="space-y-2.5">
                {column.items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                    Aucun lead à cette étape
                  </div>
                ) : (
                  column.items.map((lead) => (
                    <button
                      key={lead.id}
                      onClick={() => onSelect(lead)}
                      className="w-full rounded-xl border border-border bg-card p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 flex-1 truncate text-[13px] font-medium">
                          {lead.fullName}
                        </p>
                        <span
                          className={cn(
                            "tnum shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
                            lead.score >= 80
                              ? "bg-success/12 text-success"
                              : lead.score >= 55
                                ? "bg-warning/15 text-warning"
                                : "bg-muted text-muted-foreground",
                          )}
                        >
                          {lead.score}
                        </span>
                      </div>

                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {PROPERTY_META[lead.propertyType].label} · {lead.surface} m² ·{" "}
                        {lead.district}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="tnum text-[13px] font-semibold">
                          {formatCurrencyCompact(lead.estimatedValue)}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {lead.assignedTo.split(" ")[0]}
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Loading + empty                                                    */
/* ------------------------------------------------------------------ */

function TableSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-4 border-b border-border px-4 py-3">
        {["28%", "20%", "14%", "8%", "12%", "12%"].map((w, i) => (
          <Skeleton key={i} className="h-3" style={{ width: w }} />
        ))}
      </div>

      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-border px-4 py-4 last:border-0">
          <div className="flex w-[28%] items-center gap-3">
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="w-[20%] space-y-1.5">
            <Skeleton className="h-3.5 w-4/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <Skeleton className="h-3.5 w-[14%]" />
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <Skeleton className="h-5 w-[12%] rounded-md" />
          <Skeleton className="h-3.5 w-[12%]" />
        </div>
      ))}
    </Card>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <Card className="flex flex-col items-center justify-center px-6 py-20 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Inbox className="size-6" aria-hidden />
      </span>
      <h3 className="mt-5 text-base">Aucun lead ne correspond à ces filtres</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Élargissez la recherche ou remettez les filtres à zéro. Les nouveaux leads arrivent en
        temps réel, dès qu&apos;un propriétaire complète le formulaire d&apos;estimation.
      </p>
      <div className="mt-6 flex gap-2.5">
        <Button variant="outline" onClick={onReset}>
          <X />
          Réinitialiser les filtres
        </Button>
        <Button
          onClick={() => toast.success("Campagne relancée", { description: "Démonstration." })}
        >
          <CalendarDays />
          Programmer une campagne
        </Button>
      </div>
    </Card>
  );
}
