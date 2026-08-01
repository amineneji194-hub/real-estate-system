"use client";

import * as React from "react";
import {
  Building2,
  CalendarPlus,
  Clock4,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
  Ruler,
  Target,
  User,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/input";
import { toast } from "@/components/ui/toaster";
import {
  PROPERTY_META,
  SOURCE_META,
  STATUS_META,
  TIMELINE_META,
  type Lead,
} from "@/lib/demo-data";
import { formatCurrency, formatDateTime, formatRelative, initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ScoreDial({ score, className }: { score: number; className?: string }) {
  const tone =
    score >= 80 ? "text-success" : score >= 55 ? "text-warning" : "text-muted-foreground";
  const circumference = 2 * Math.PI * 20;

  return (
    <div className={cn("relative grid size-12 shrink-0 place-items-center", className)}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="24" cy="24" r="20" fill="none" stroke="var(--muted)" strokeWidth="4" />
        <circle
          cx="24"
          cy="24"
          r="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
          className={cn("transition-[stroke-dashoffset] duration-700 ease-out", tone)}
        />
      </svg>
      <span className={cn("tnum relative text-[13px] font-semibold", tone)}>{score}</span>
      <span className="sr-only">Score d&apos;intention : {score} sur 100</span>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <div className="min-w-0 flex-1">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 text-sm font-medium">{value}</dd>
      </div>
    </div>
  );
}

export function LeadDetailDialog({
  lead,
  open,
  onOpenChange,
}: {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [note, setNote] = React.useState("");

  React.useEffect(() => {
    if (!open) setNote("");
  }, [open]);

  if (!lead) return null;

  const status = STATUS_META[lead.status];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {initials(lead.fullName)}
            </span>
            <div className="min-w-0 flex-1">
              <DialogTitle className="truncate">{lead.fullName}</DialogTitle>
              <DialogDescription className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="tnum font-mono text-xs">{lead.reference}</span>
                <span aria-hidden>·</span>
                <span>Reçu {formatRelative(lead.createdAt)}</span>
                <span aria-hidden>·</span>
                <span>{SOURCE_META[lead.source].label}</span>
              </DialogDescription>
            </div>
            <ScoreDial score={lead.score} />
          </div>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={status.badge}>
            <span className={cn("size-1.5 rounded-full", status.dot)} aria-hidden />
            {status.label}
          </Badge>
          {lead.tags.map((tag) => (
            <Badge key={tag} variant="neutral">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Primary actions sit above the fold — the point of opening a lead
            is to contact them, not to read about them. */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Button
            onClick={() => toast.success("Appel lancé", { description: "Démonstration — aucun appel réel." })}
          >
            <PhoneCall />
            Appeler
          </Button>
          <Button
            variant="outline"
            onClick={() => toast.success("Conversation ouverte", { description: "Démonstration." })}
          >
            <MessageCircle />
            WhatsApp
          </Button>
          <Button
            variant="outline"
            className="col-span-2 sm:col-span-1"
            onClick={() => toast.success("Rendez-vous proposé", { description: "Démonstration." })}
          >
            <CalendarPlus />
            Rendez-vous
          </Button>
        </div>

        <Separator />

        <dl className="grid gap-5 sm:grid-cols-2">
          <DetailRow
            icon={Building2}
            label="Bien"
            value={`${PROPERTY_META[lead.propertyType].label}${lead.rooms ? ` · S+${lead.rooms}` : ""}`}
          />
          <DetailRow icon={Ruler} label="Surface" value={`${lead.surface} m²`} />
          <DetailRow icon={MapPin} label="Localisation" value={`${lead.district}, ${lead.city}`} />
          <DetailRow
            icon={Target}
            label="Valeur estimée"
            value={<span className="tnum">{formatCurrency(lead.estimatedValue)}</span>}
          />
          <DetailRow
            icon={Clock4}
            label="Délai de vente"
            value={TIMELINE_META[lead.timeline].label}
          />
          <DetailRow icon={User} label="Négociateur" value={lead.assignedTo} />
          <DetailRow
            icon={PhoneCall}
            label="Téléphone"
            value={<span className="tnum">{lead.phone}</span>}
          />
          <DetailRow icon={Mail} label="E-mail" value={lead.email} />
        </dl>

        <div className="rounded-lg bg-muted/50 p-4">
          <p className="text-xs font-medium text-muted-foreground">Motivation déclarée</p>
          <p className="mt-1 text-sm">{lead.motivation}</p>
        </div>

        <Separator />

        <div>
          <h4 className="text-sm font-semibold">Historique</h4>

          {lead.notes.length > 0 ? (
            <ol className="mt-4 space-y-4">
              {lead.notes.map((entry) => (
                <li key={entry.id} className="flex gap-3">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-relaxed">{entry.body}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {entry.author} · {formatDateTime(entry.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Aucune activité pour l&apos;instant. Ce lead attend un premier contact.
            </p>
          )}

          <div className="mt-4">
            <label htmlFor="note" className="sr-only">
              Ajouter une note
            </label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ajouter une note d'appel, un compte rendu de visite…"
              className="min-h-20"
            />
            <div className="mt-2 flex justify-end">
              <Button
                size="sm"
                disabled={!note.trim()}
                onClick={() => {
                  toast.success("Note enregistrée", {
                    description: "Démonstration — la note n'est pas persistée.",
                  });
                  setNote("");
                }}
              >
                Enregistrer la note
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
