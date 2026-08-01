"use client";

import * as React from "react";
import {
  CalendarCheck,
  CalendarPlus,
  CalendarX,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock4,
  MapPin,
  PhoneCall,
  Sparkles,
  User,
  Video,
} from "lucide-react";

import { PageBody, PageHeader } from "@/components/app/page-header";
import { KpiCard, KpiCardSkeleton } from "@/components/app/kpi-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toaster";
import { useDemoLoad } from "@/hooks/use-demo-load";
import {
  APPOINTMENTS,
  APPOINTMENT_META,
  TEAM,
  type Appointment,
  type AppointmentStatus,
} from "@/lib/demo-data";
import { formatCurrencyCompact, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_META: Record<
  AppointmentStatus,
  { label: string; badge: "default" | "neutral" | "success" | "warning" | "destructive" }
> = {
  confirme: { label: "Confirmé", badge: "success" },
  en_attente: { label: "En attente", badge: "warning" },
  annule: { label: "Annulé", badge: "destructive" },
  termine: { label: "Terminé", badge: "neutral" },
};

const SLOT_HOURS = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
const DAY_LABELS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

const startOfWeek = (date: Date) => {
  const result = new Date(date);
  // Tunisian working week reads Monday → Sunday.
  const day = (result.getDay() + 6) % 7;
  result.setDate(result.getDate() - day);
  result.setHours(0, 0, 0, 0);
  return result;
};

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export default function AppointmentsPage() {
  const { data, loading } = useDemoLoad(() => APPOINTMENTS, 640);
  const [weekOffset, setWeekOffset] = React.useState(0);

  const appointments = data ?? [];

  const weekStart = React.useMemo(() => {
    const base = startOfWeek(new Date());
    base.setDate(base.getDate() + weekOffset * 7);
    return base;
  }, [weekOffset]);

  const weekDays = React.useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);
        return d;
      }),
    [weekStart],
  );

  const stats = React.useMemo(() => {
    if (!appointments.length) return null;
    const today = new Date();
    const upcoming = appointments.filter((a) => new Date(a.start) >= today && a.status !== "annule");

    // Confirmation is only meaningful for appointments still awaiting the
    // owner's answer — past visits are already settled and would otherwise
    // drag the rate down without saying anything useful.
    const scheduled = appointments.filter((a) => a.status !== "termine");
    const confirmed = scheduled.filter((a) => a.status === "confirme");
    const cancelled = scheduled.filter((a) => a.status === "annule");

    return {
      todayCount: appointments.filter((a) => sameDay(new Date(a.start), today)).length,
      upcoming: upcoming.length,
      confirmRate: scheduled.length ? (confirmed.length / scheduled.length) * 100 : 0,
      pipelineValue: upcoming.reduce((sum, a) => sum + a.estimatedValue, 0),
      cancelRate: scheduled.length ? (cancelled.length / scheduled.length) * 100 : 0,
    };
  }, [appointments]);

  const monthLabel = new Intl.DateTimeFormat("fr-TN", {
    month: "long",
    year: "numeric",
  }).format(weekStart);

  return (
    <>
      <PageHeader
        title="Rendez-vous"
        description="L'agenda partagé de vos négociateurs et le lien de réservation que reçoivent les propriétaires."
        actions={
          <Button onClick={() => toast.success("Nouveau rendez-vous", { description: "Démonstration." })}>
            <CalendarPlus />
            Créer un rendez-vous
          </Button>
        }
      />

      <PageBody>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {loading || !stats ? (
            Array.from({ length: 4 }).map((_, i) => <KpiCardSkeleton key={i} />)
          ) : (
            <>
              <KpiCard
                label="Rendez-vous aujourd'hui"
                rawValue={stats.todayCount}
                format={(n) => Math.round(n).toString()}
                icon={CalendarCheck}
                hint="Visites d'estimation, visites acquéreur et signatures prévues aujourd'hui."
              />
              <KpiCard
                label="À venir cette période"
                rawValue={stats.upcoming}
                format={(n) => Math.round(n).toString()}
                delta={12.5}
                icon={Clock4}
              />
              <KpiCard
                label="Taux de confirmation"
                rawValue={stats.confirmRate}
                format={(n) => `${n.toFixed(0)} %`}
                delta={6.1}
                icon={Check}
                hint="Part des rendez-vous confirmés par le propriétaire après le rappel automatique."
              />
              <KpiCard
                label="Valeur des biens à visiter"
                rawValue={stats.pipelineValue}
                format={formatCurrencyCompact}
                delta={19.8}
                icon={Sparkles}
                hint="Somme des valeurs estimées des biens dont la visite est encore à venir."
              />
            </>
          )}
        </div>

        <Tabs defaultValue="agenda">
          <TabsList>
            <TabsTrigger value="agenda">
              <CalendarCheck />
              Agenda de l&apos;équipe
            </TabsTrigger>
            <TabsTrigger value="reserver">
              <CalendarPlus />
              Page de réservation
            </TabsTrigger>
          </TabsList>

          {/* ============================ AGENDA =========================== */}
          <TabsContent value="agenda" className="space-y-5">
            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setWeekOffset((v) => v - 1)}
                    aria-label="Semaine précédente"
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setWeekOffset((v) => v + 1)}
                    aria-label="Semaine suivante"
                  >
                    <ChevronRight />
                  </Button>
                  <h3 className="ml-1 text-[15px] font-semibold capitalize">{monthLabel}</h3>
                  {weekOffset !== 0 && (
                    <Button variant="ghost" size="sm" onClick={() => setWeekOffset(0)}>
                      Cette semaine
                    </Button>
                  )}
                </div>

                <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  {Object.entries(APPOINTMENT_META).map(([key, meta]) => (
                    <li key={key} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className={cn("size-2.5 rounded-[3px]", meta.tone)} aria-hidden />
                      {meta.label}
                    </li>
                  ))}
                </ul>
              </div>

              {loading ? (
                <div className="grid grid-cols-7 gap-px bg-border">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <div key={i} className="min-h-64 space-y-2 bg-card p-2">
                      <Skeleton className="h-8 w-full" />
                      <Skeleton className="h-16 w-full rounded-lg" />
                      <Skeleton className="h-16 w-full rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : (
                <WeekGrid days={weekDays} appointments={appointments} />
              )}
            </Card>

            <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
              <Card className="overflow-hidden">
                <div className="border-b border-border p-5 sm:p-6">
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                    Prochains rendez-vous
                  </h3>
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    Triés par heure de début. Les rendez-vous en attente demandent une confirmation.
                  </p>
                </div>

                {loading ? (
                  <div className="space-y-3 p-5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full rounded-lg" />
                    ))}
                  </div>
                ) : (
                  <UpcomingList appointments={appointments} />
                )}
              </Card>

              <Card className="p-5 sm:p-6">
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
                  Charge par négociateur
                </h3>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  Répartition des visites de la semaine.
                </p>

                <ul className="mt-6 space-y-4">
                  {TEAM.filter((m) => m.active).map((member) => {
                    const count = appointments.filter((a) => a.agent === member.name).length;
                    const max = Math.max(
                      1,
                      ...TEAM.map((m) => appointments.filter((a) => a.agent === m.name).length),
                    );

                    return (
                      <li key={member.id}>
                        <div className="flex items-baseline justify-between text-[13px]">
                          <span className="font-medium">{member.name}</span>
                          <span className="tnum text-muted-foreground">
                            {count} rendez-vous
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-chart-1 transition-[width] duration-700"
                            style={{ width: `${(count / max) * 100}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <Separator className="my-6" />

                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-[13px] font-medium">Rappel automatique</p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                    Un message WhatsApp part 24 h et 2 h avant chaque visite. Le taux
                    d&apos;absence est passé de 23 % à{" "}
                    <span className="tnum font-medium text-success">7 %</span>.
                  </p>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* ========================== BOOKING ============================ */}
          <TabsContent value="reserver">
            <BookingPanel />
          </TabsContent>
        </Tabs>
      </PageBody>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Week grid                                                          */
/* ------------------------------------------------------------------ */

function WeekGrid({ days, appointments }: { days: Date[]; appointments: Appointment[] }) {
  const today = new Date();

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[760px] grid-cols-7 gap-px bg-border">
        {days.map((day) => {
          const dayAppointments = appointments
            .filter((a) => sameDay(new Date(a.start), day))
            .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
          const isToday = sameDay(day, today);

          return (
            <div key={day.toISOString()} className="min-h-72 bg-card p-2">
              <div
                className={cn(
                  "mb-2 flex items-center justify-between rounded-lg px-2 py-1.5",
                  isToday && "bg-primary/10",
                )}
              >
                <span className="text-xs font-medium text-muted-foreground">
                  {DAY_LABELS[day.getDay()]}
                </span>
                <span
                  className={cn(
                    "tnum text-sm font-semibold",
                    isToday ? "text-primary" : "text-foreground",
                  )}
                >
                  {day.getDate()}
                </span>
              </div>

              <div className="space-y-1.5">
                {dayAppointments.length === 0 ? (
                  <p className="px-2 py-4 text-center text-[11px] text-muted-foreground">
                    Libre
                  </p>
                ) : (
                  dayAppointments.map((appointment) => {
                    const meta = APPOINTMENT_META[appointment.type];
                    return (
                      <button
                        key={appointment.id}
                        onClick={() =>
                          toast.success(appointment.leadName, {
                            description: `${meta.label} · ${appointment.address} · démonstration`,
                          })
                        }
                        className={cn(
                          "w-full rounded-lg border border-border bg-background p-2 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          appointment.status === "annule" && "opacity-50",
                        )}
                      >
                        <span className="flex items-center gap-1.5">
                          <span className={cn("size-2 shrink-0 rounded-full", meta.tone)} aria-hidden />
                          <span className="tnum text-[11px] font-medium">
                            {formatTime(appointment.start)}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "mt-1 block truncate text-[11px]",
                            appointment.status === "annule"
                              ? "text-muted-foreground line-through"
                              : "text-foreground",
                          )}
                        >
                          {appointment.leadName}
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                          {meta.label}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Upcoming list                                                      */
/* ------------------------------------------------------------------ */

function UpcomingList({ appointments }: { appointments: Appointment[] }) {
  const upcoming = appointments
    .filter((a) => new Date(a.start) >= new Date() && a.status !== "annule")
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 7);

  if (upcoming.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <CalendarX className="mx-auto size-8 text-muted-foreground" aria-hidden />
        <p className="mt-3 text-sm font-medium">Aucun rendez-vous à venir</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Partagez votre lien de réservation pour remplir l&apos;agenda.
        </p>
      </div>
    );
  }

  const dateFmt = new Intl.DateTimeFormat("fr-TN", { weekday: "short", day: "numeric", month: "short" });

  return (
    <ul className="divide-y divide-border">
      {upcoming.map((appointment) => {
        const meta = APPOINTMENT_META[appointment.type];
        const status = STATUS_META[appointment.status];

        return (
          <li key={appointment.id} className="flex flex-wrap items-center gap-4 p-4 sm:px-6">
            <div className="flex w-16 shrink-0 flex-col items-center rounded-lg bg-muted/60 py-2">
              <span className="text-[10px] uppercase text-muted-foreground">
                {dateFmt.format(new Date(appointment.start)).split(" ")[0]}
              </span>
              <span className="tnum text-lg font-semibold leading-tight">
                {new Date(appointment.start).getDate()}
              </span>
              <span className="tnum text-[10px] text-muted-foreground">
                {formatTime(appointment.start)}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("size-2 shrink-0 rounded-full", meta.tone)} aria-hidden />
                <p className="truncate text-[13px] font-medium">{appointment.leadName}</p>
                <Badge variant={status.badge}>{status.label}</Badge>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3" aria-hidden />
                  {appointment.address}
                </span>
                <span className="inline-flex items-center gap-1">
                  <User className="size-3" aria-hidden />
                  {appointment.agent}
                </span>
                <span className="tnum inline-flex items-center gap-1">
                  <Clock4 className="size-3" aria-hidden />
                  {appointment.durationMinutes} min
                </span>
              </p>
            </div>

            <div className="flex shrink-0 gap-2">
              <Button
                variant="outline"
                size="icon-sm"
                aria-label={`Appeler ${appointment.leadName}`}
                onClick={() => toast.success("Appel lancé", { description: "Démonstration." })}
              >
                <PhoneCall />
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label={`Passer en visioconférence avec ${appointment.leadName}`}
                onClick={() => toast.success("Lien visio copié", { description: "Démonstration." })}
              >
                <Video />
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/*  Booking panel — what the property owner sees                       */
/* ------------------------------------------------------------------ */

function BookingPanel() {
  const [selectedDay, setSelectedDay] = React.useState(1);
  const [selectedSlot, setSelectedSlot] = React.useState<string | null>(null);
  const [confirmed, setConfirmed] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  const days = React.useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        d.setHours(0, 0, 0, 0);
        return d;
      }),
    [],
  );

  // Deterministic availability so the demo doesn't reshuffle on every render.
  const isSlotTaken = (dayIndex: number, slotIndex: number) =>
    (dayIndex * 7 + slotIndex * 3) % 5 === 0;

  const chosenDay = days[selectedDay];
  const dayFmt = new Intl.DateTimeFormat("fr-TN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  async function confirm() {
    setPending(true);
    await new Promise((resolve) => setTimeout(resolve, 900));
    setPending(false);
    setConfirmed(true);
  }

  if (confirmed) {
    return (
      <Card className="flex flex-col items-center px-6 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-success/12 text-success">
          <Check className="size-8" strokeWidth={2.5} aria-hidden />
        </span>
        <h3 className="mt-6 text-xl">Rendez-vous confirmé</h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {dayFmt.format(chosenDay)} à {selectedSlot}. Une confirmation WhatsApp part
          immédiatement, suivie d&apos;un rappel 24 h avant la visite.
        </p>
        <Badge variant="warning" className="mt-4">
          Démonstration — aucun rendez-vous n&apos;a réellement été créé
        </Badge>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setConfirmed(false);
            setSelectedSlot(null);
          }}
        >
          Réserver un autre créneau
        </Button>
      </Card>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <Card className="p-5 sm:p-6">
        <h3 className="text-[15px] font-semibold tracking-[-0.01em]">
          Choisissez votre créneau d&apos;estimation
        </h3>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Voici la page que le propriétaire voit après avoir rempli le formulaire.
        </p>

        {/* Day strip */}
        <div className="mt-6">
          <p className="text-[13px] font-medium">Date</p>
          <div className="mt-2.5 flex gap-2 overflow-x-auto pb-2">
            {days.map((day, i) => {
              const isSelected = i === selectedDay;
              const isWeekend = day.getDay() === 0;

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => {
                    setSelectedDay(i);
                    setSelectedSlot(null);
                  }}
                  disabled={isWeekend}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex w-16 shrink-0 flex-col items-center rounded-xl border py-3 transition-all",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    "disabled:cursor-not-allowed disabled:opacity-40",
                    isSelected
                      ? "border-primary bg-primary/[0.07] ring-1 ring-primary"
                      : "border-border bg-background hover:border-foreground/20",
                  )}
                >
                  <span className="text-[10px] uppercase text-muted-foreground">
                    {DAY_LABELS[day.getDay()]}
                  </span>
                  <span
                    className={cn(
                      "tnum mt-0.5 text-lg font-semibold leading-tight",
                      isSelected && "text-primary",
                    )}
                  >
                    {day.getDate()}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {i === 0 ? "auj." : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Slots */}
        <div className="mt-6">
          <p className="text-[13px] font-medium">
            Heure — <span className="font-normal capitalize text-muted-foreground">{dayFmt.format(chosenDay)}</span>
          </p>

          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SLOT_HOURS.map((slot, i) => {
              const taken = isSlotTaken(selectedDay, i);
              const isSelected = selectedSlot === slot;

              return (
                <button
                  key={slot}
                  onClick={() => setSelectedSlot(slot)}
                  disabled={taken}
                  aria-pressed={isSelected}
                  className={cn(
                    "tnum h-11 rounded-lg border text-sm font-medium transition-all",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    taken && "cursor-not-allowed border-border bg-muted/40 text-muted-foreground/50 line-through",
                    !taken && isSelected && "border-primary bg-primary text-primary-foreground",
                    !taken && !isSelected && "border-border bg-background hover:border-foreground/20 hover:bg-accent",
                  )}
                >
                  {slot}
                </button>
              );
            })}
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            Les créneaux barrés sont déjà réservés. Durée d&apos;une visite d&apos;estimation :
            environ 45 minutes.
          </p>
        </div>
      </Card>

      {/* Summary */}
      <Card className="flex h-fit flex-col p-5 sm:p-6 lg:sticky lg:top-24">
        <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Récapitulatif</h3>

        <dl className="mt-5 space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <CalendarCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <div>
              <dt className="text-xs text-muted-foreground">Date</dt>
              <dd className="mt-0.5 font-medium capitalize">{dayFmt.format(chosenDay)}</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock4 className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <div>
              <dt className="text-xs text-muted-foreground">Heure</dt>
              <dd className={cn("tnum mt-0.5 font-medium", !selectedSlot && "text-muted-foreground")}>
                {selectedSlot ?? "À sélectionner"}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <User className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <div>
              <dt className="text-xs text-muted-foreground">Négociateur</dt>
              <dd className="mt-0.5 font-medium">Sarra Ben Amor</dd>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <div>
              <dt className="text-xs text-muted-foreground">Lieu</dt>
              <dd className="mt-0.5 font-medium">Sur place, à votre adresse</dd>
            </div>
          </div>
        </dl>

        <Separator className="my-6" />

        <Button size="lg" disabled={!selectedSlot} loading={pending} onClick={confirm}>
          Confirmer le rendez-vous
        </Button>

        <p className="mt-3 text-center text-xs text-muted-foreground">
          Gratuit et sans engagement · annulable en un clic
        </p>
      </Card>
    </div>
  );
}
