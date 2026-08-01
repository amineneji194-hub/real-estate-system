"use client";

import * as React from "react";
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Coins,
  Database,
  Info,
  MoreHorizontal,
  Search,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";

import { PageBody, PageHeader } from "@/components/app/page-header";
import { KpiCard, KpiCardSkeleton } from "@/components/app/kpi-card";
import { ChartFrame, SERIES_COLORS, type SeriesDef } from "@/components/charts/chart-frame";
import { TrendChart } from "@/components/charts/charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toaster";
import { useDemoLoad } from "@/hooks/use-demo-load";
import { ACCOUNTS, AUDIT_LOG, PLATFORM_MRR, type AgencyAccount } from "@/lib/demo-data";
import { formatCurrency, formatDateTime, formatNumber, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

const ACCOUNT_STATUS: Record<
  AgencyAccount["status"],
  { label: string; badge: "success" | "warning" | "destructive" }
> = {
  actif: { label: "Actif", badge: "success" },
  essai: { label: "Période d'essai", badge: "warning" },
  suspendu: { label: "Suspendu", badge: "destructive" },
};

const SEVERITY: Record<
  (typeof AUDIT_LOG)[number]["severity"],
  { icon: React.ElementType; className: string; label: string }
> = {
  info: { icon: Info, className: "text-muted-foreground", label: "Information" },
  attention: { icon: AlertTriangle, className: "text-warning", label: "Attention" },
  critique: { icon: ShieldAlert, className: "text-destructive", label: "Critique" },
};

const SERVICES = [
  { name: "API applicative", uptime: 99.98, status: "ok" as const, latency: "84 ms" },
  { name: "Formulaire d'estimation", uptime: 99.99, status: "ok" as const, latency: "112 ms" },
  { name: "Passerelle WhatsApp", uptime: 99.71, status: "degraded" as const, latency: "612 ms" },
  { name: "Moteur de scoring", uptime: 100, status: "ok" as const, latency: "38 ms" },
  { name: "Envoi des e-mails", uptime: 99.94, status: "ok" as const, latency: "203 ms" },
  { name: "Sauvegardes", uptime: 100, status: "ok" as const, latency: "—" },
];

export default function AdminPage() {
  const { data, loading } = useDemoLoad(
    () => ({ accounts: ACCOUNTS, mrr: PLATFORM_MRR, audit: AUDIT_LOG }),
    700,
  );
  const [query, setQuery] = React.useState("");

  const accounts = data?.accounts ?? [];

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return accounts;
    return accounts.filter(
      (a) => a.name.toLowerCase().includes(needle) || a.city.toLowerCase().includes(needle),
    );
  }, [accounts, query]);

  const totals = React.useMemo(() => {
    if (!accounts.length) return null;
    return {
      mrr: accounts.reduce((sum, a) => sum + a.mrr, 0),
      accounts: accounts.length,
      seats: accounts.reduce((sum, a) => sum + a.seats, 0),
      leads: accounts.reduce((sum, a) => sum + a.leadsThisMonth, 0),
      atRisk: accounts.filter((a) => a.health < 60).length,
    };
  }, [accounts]);

  const mrrSeries: SeriesDef[] = [
    { key: "mrr", label: "Revenu mensuel récurrent", color: SERIES_COLORS[0], format: formatCurrency },
    { key: "accounts", label: "Agences actives", color: SERIES_COLORS[2] },
  ];

  return (
    <>
      <PageHeader
        title="Administration"
        description="Vue plateforme : comptes agences, revenus récurrents, santé des services et journal d'audit."
        actions={
          <Badge variant="warning">
            <ShieldAlert />
            Accès réservé — rôle super-administrateur
          </Badge>
        }
      />

      <PageBody>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {loading || !totals ? (
            Array.from({ length: 4 }).map((_, i) => <KpiCardSkeleton key={i} />)
          ) : (
            <>
              <KpiCard
                label="Revenu mensuel récurrent"
                rawValue={totals.mrr}
                format={formatCurrency}
                delta={11.4}
                icon={Coins}
                hint="Somme des abonnements mensuels de tous les comptes actifs."
                spark={PLATFORM_MRR.map((m) => m.mrr)}
              />
              <KpiCard
                label="Agences clientes"
                rawValue={totals.accounts}
                format={(n) => Math.round(n).toString()}
                delta={14.3}
                icon={Building2}
              />
              <KpiCard
                label="Sièges utilisateurs"
                rawValue={totals.seats}
                format={(n) => Math.round(n).toString()}
                delta={9.6}
                icon={Users}
              />
              <KpiCard
                label="Leads traités ce mois"
                rawValue={totals.leads}
                format={(n) => formatNumber(Math.round(n))}
                delta={22.8}
                icon={TrendingUp}
                hint="Volume cumulé de tous les comptes de la plateforme."
              />
            </>
          )}
        </div>

        <Tabs defaultValue="comptes">
          <TabsList>
            <TabsTrigger value="comptes">
              <Building2 />
              Comptes
            </TabsTrigger>
            <TabsTrigger value="revenus">
              <TrendingUp />
              Revenus
            </TabsTrigger>
            <TabsTrigger value="sante">
              <Activity />
              Santé système
            </TabsTrigger>
            <TabsTrigger value="audit">
              <Database />
              Journal d&apos;audit
            </TabsTrigger>
          </TabsList>

          {/* =========================== COMPTES ========================== */}
          <TabsContent value="comptes">
            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:p-5">
                <div className="relative w-full max-w-xs">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Rechercher une agence…"
                    aria-label="Rechercher une agence"
                    className="h-10 pl-9"
                  />
                </div>

                {totals && totals.atRisk > 0 && (
                  <Badge variant="destructive">
                    <AlertTriangle />
                    {totals.atRisk} compte{totals.atRisk > 1 ? "s" : ""} à risque
                  </Badge>
                )}
              </div>

              {loading ? (
                <div className="space-y-3 p-5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : (
                <TableWrap>
                  <Table>
                    <caption className="sr-only">
                      Comptes agences de la plateforme, avec formule, volume et score de santé
                    </caption>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead scope="col">Agence</TableHead>
                        <TableHead scope="col">Formule</TableHead>
                        <TableHead scope="col" className="text-right">Sièges</TableHead>
                        <TableHead scope="col" className="text-right">Leads / mois</TableHead>
                        <TableHead scope="col" className="text-right">Abonnement</TableHead>
                        <TableHead scope="col">Santé</TableHead>
                        <TableHead scope="col">Statut</TableHead>
                        <TableHead scope="col" className="text-right">Client depuis</TableHead>
                        <TableHead scope="col"><span className="sr-only">Actions</span></TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {filtered.map((account) => {
                        const status = ACCOUNT_STATUS[account.status];
                        return (
                          <TableRow key={account.id}>
                            <TableCell>
                              <p className="whitespace-nowrap text-[13px] font-medium">
                                {account.name}
                              </p>
                              <p className="text-xs text-muted-foreground">{account.city}</p>
                            </TableCell>

                            <TableCell>
                              <Badge
                                variant={account.plan === "Enterprise" ? "default" : "neutral"}
                                className="whitespace-nowrap"
                              >
                                {account.plan}
                              </Badge>
                            </TableCell>

                            <TableCell className="tnum text-right">{account.seats}</TableCell>
                            <TableCell className="tnum text-right">
                              {formatNumber(account.leadsThisMonth)}
                            </TableCell>
                            <TableCell className="tnum whitespace-nowrap text-right font-medium">
                              {formatCurrency(account.mrr)}
                            </TableCell>

                            <TableCell>
                              <div className="flex w-28 items-center gap-2">
                                <Progress
                                  value={account.health}
                                  className="h-1.5 flex-1"
                                  indicatorClassName={cn(
                                    account.health >= 75
                                      ? "bg-success"
                                      : account.health >= 50
                                        ? "bg-warning"
                                        : "bg-destructive",
                                  )}
                                  aria-label={`Score de santé de ${account.name}`}
                                />
                                <span className="tnum w-7 text-right text-xs text-muted-foreground">
                                  {account.health}
                                </span>
                              </div>
                            </TableCell>

                            <TableCell>
                              <Badge variant={status.badge} className="whitespace-nowrap">
                                {status.label}
                              </Badge>
                            </TableCell>

                            <TableCell className="whitespace-nowrap text-right text-xs text-muted-foreground">
                              {formatRelative(account.joinedAt)}
                            </TableCell>

                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={`Actions pour ${account.name}`}
                                  >
                                    <MoreHorizontal />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={() =>
                                      toast.success("Session ouverte", {
                                        description: `Connexion en tant que ${account.name} — démonstration.`,
                                      })
                                    }
                                  >
                                    Se connecter en tant que
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>Voir la facturation</DropdownMenuItem>
                                  <DropdownMenuItem>Modifier la formule</DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem destructive>
                                    Suspendre le compte
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableWrap>
              )}
            </Card>
          </TabsContent>

          {/* =========================== REVENUS ========================== */}
          <TabsContent value="revenus" className="space-y-5">
            {loading ? (
              <Card className="p-6">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="mt-6 h-72 w-full" />
              </Card>
            ) : (
              <ChartFrame
                title="Revenu récurrent et parc de comptes"
                description="Douze derniers mois. Deux mesures d'échelles différentes — chacune sur son propre graphique."
                series={[mrrSeries[0]]}
                rows={PLATFORM_MRR.map((m) => ({
                  label: m.label,
                  values: { mrr: m.mrr },
                }))}
                rowLabel="Mois"
              >
                <TrendChart
                  data={PLATFORM_MRR}
                  series={[mrrSeries[0]]}
                  height={280}
                  yTickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
              </ChartFrame>
            )}

            {!loading && (
              <ChartFrame
                title="Nombre d'agences clientes"
                description="Le parc de comptes, suivi séparément pour éviter un double axe illisible."
                series={[mrrSeries[1]]}
                rows={PLATFORM_MRR.map((m) => ({
                  label: m.label,
                  values: { accounts: m.accounts },
                }))}
                rowLabel="Mois"
              >
                <TrendChart
                  data={PLATFORM_MRR}
                  series={[mrrSeries[1]]}
                  variant="line"
                  height={220}
                />
              </ChartFrame>
            )}

            <div className="grid gap-5 sm:grid-cols-3">
              {[
                { label: "Revenu moyen par compte", value: totals ? formatCurrency(Math.round(totals.mrr / totals.accounts)) : "—", hint: "MRR divisé par le nombre de comptes" },
                { label: "Taux d'attrition mensuel", value: "1,8 %", hint: "Comptes résiliés sur le mois écoulé" },
                { label: "Valeur vie client estimée", value: "38 400 DT", hint: "Basée sur une durée moyenne de 32 mois" },
              ].map((item) => (
                <Card key={item.label} className="p-5">
                  <p className="text-[13px] text-muted-foreground">{item.label}</p>
                  <p className="tnum mt-2 text-2xl font-semibold tracking-[-0.02em]">{item.value}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">{item.hint}</p>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ============================ SANTÉ =========================== */}
          <TabsContent value="sante" className="space-y-5">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
                <div>
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                    État des services
                  </h3>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    Disponibilité mesurée sur les 30 derniers jours.
                  </p>
                </div>
                <Badge variant="warning">1 service dégradé</Badge>
              </div>

              <ul className="divide-y divide-border">
                {SERVICES.map((service) => (
                  <li key={service.name} className="flex flex-wrap items-center gap-4 p-4 sm:px-6">
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-lg",
                        service.status === "ok"
                          ? "bg-success/12 text-success"
                          : "bg-warning/15 text-warning",
                      )}
                    >
                      {service.status === "ok" ? (
                        <CheckCircle2 className="size-4" aria-hidden />
                      ) : (
                        <AlertTriangle className="size-4" aria-hidden />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium">{service.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {service.status === "ok" ? "Opérationnel" : "Latence élevée"}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="tnum text-[13px] font-medium">{service.latency}</p>
                      <p className="text-[10px] text-muted-foreground">latence</p>
                    </div>

                    <div className="w-24 text-right">
                      <p className="tnum text-[13px] font-medium">
                        {service.uptime.toFixed(2).replace(".", ",")} %
                      </p>
                      <p className="text-[10px] text-muted-foreground">disponibilité</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <div className="grid gap-5 sm:grid-cols-3">
              {[
                { label: "Requêtes API / min", value: "4 812", detail: "Pic à 9 240 lundi 08 h" },
                { label: "Messages WhatsApp / jour", value: "1 306", detail: "Quota Meta : 2 000 / jour" },
                { label: "Stockage utilisé", value: "148 Go", detail: "Sur 500 Go provisionnés" },
              ].map((item) => (
                <Card key={item.label} className="p-5">
                  <p className="text-[13px] text-muted-foreground">{item.label}</p>
                  <p className="tnum mt-2 text-2xl font-semibold tracking-[-0.02em]">{item.value}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">{item.detail}</p>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ============================ AUDIT =========================== */}
          <TabsContent value="audit">
            <Card className="overflow-hidden">
              <div className="border-b border-border p-5 sm:p-6">
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Journal d&apos;audit</h3>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  Toute action sensible est enregistrée de façon immuable et conservée 24 mois.
                </p>
              </div>

              {loading ? (
                <div className="space-y-3 p-5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : (
                <ol className="divide-y divide-border">
                  {AUDIT_LOG.map((entry) => {
                    const severity = SEVERITY[entry.severity];
                    return (
                      <li key={entry.id} className="flex items-start gap-3.5 p-4 sm:px-6">
                        <severity.icon
                          className={cn("mt-0.5 size-4 shrink-0", severity.className)}
                          aria-hidden
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] leading-relaxed">
                            <span className="font-medium">{entry.actor}</span> {entry.action}{" "}
                            <span className="font-medium">{entry.target}</span>
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            <span className="sr-only">Niveau : {severity.label}. </span>
                            {formatDateTime(entry.at)} · {formatRelative(entry.at)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              <div className="border-t border-border p-4 sm:px-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    toast.success("Export du journal", { description: "Démonstration — aucun fichier généré." })
                  }
                >
                  Exporter le journal complet
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </PageBody>
    </>
  );
}
