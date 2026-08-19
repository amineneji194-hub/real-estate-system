/**
 * Dates et heures, en heure de Tunis.
 *
 * Le serveur tourne en UTC : toutes les dates « du salon » passent donc par
 * `Intl` avec le fuseau Africa/Tunis. En base, un rendez-vous est stocké en
 * heure locale naïve — `date_heure` au format « AAAA-MM-JJ HH:MM » — ce qui
 * évite toute dérive de fuseau entre l'écriture et la lecture.
 */

import { SALON } from "./salon";

const TZ = SALON.fuseau;

const FORMAT_JOUR = new Intl.DateTimeFormat("fr-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const FORMAT_HEURE = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Date du jour à Tunis, au format AAAA-MM-JJ. */
export function aujourdhui(): string {
  return FORMAT_JOUR.format(new Date());
}

/** Heure courante à Tunis, en minutes depuis minuit. */
export function maintenantEnMinutes(): number {
  const [h, m] = FORMAT_HEURE.format(new Date()).split(":").map(Number);
  return h * 60 + m;
}

/** Une date AAAA-MM-JJ ramenée à midi UTC : sûr pour l'arithmétique de jours. */
function ancre(iso: string): Date {
  return new Date(`${iso}T12:00:00Z`);
}

export function ajouterJours(iso: string, jours: number): string {
  const d = ancre(iso);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
}

/** 0 = dimanche, 1 = lundi … 6 = samedi. */
export function jourDeSemaine(iso: string): number {
  return ancre(iso).getUTCDay();
}

/** Le lundi de la semaine contenant `iso`. */
export function lundiDeLaSemaine(iso: string): string {
  const jour = jourDeSemaine(iso);
  const recul = jour === 0 ? 6 : jour - 1;
  return ajouterJours(iso, -recul);
}

/** Les `n` jours ouverts à la réservation, à partir d'aujourd'hui. */
export function prochainsJours(n: number, depuis = aujourdhui()): string[] {
  return Array.from({ length: n }, (_, i) => ajouterJours(depuis, i));
}

export function versMinutes(heure: string): number {
  const [h, m] = heure.split(":").map(Number);
  return h * 60 + m;
}

export function versHeure(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** « 2026-08-22 14:30 » → { date: "2026-08-22", heure: "14:30" } */
export function decouper(dateHeure: string): { date: string; heure: string } {
  const [date, heure] = dateHeure.split(" ");
  return { date, heure };
}

export function assembler(date: string, heure: string): string {
  return `${date} ${heure}`;
}

const FORMAT_LONG = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
});

const FORMAT_COURT = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
});

const FORMAT_JOUR_SEMAINE = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "UTC",
  weekday: "long",
});

const FORMAT_MOIS = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});

/** « samedi 22 août » */
export function dateLongue(iso: string): string {
  return FORMAT_LONG.format(ancre(iso));
}

/** « sam. 22 août » */
export function dateCourte(iso: string): string {
  return FORMAT_COURT.format(ancre(iso)).replace(/\.$/, "");
}

/** « samedi » */
export function nomDuJour(iso: string): string {
  return FORMAT_JOUR_SEMAINE.format(ancre(iso));
}

/** « août 2026 » */
export function moisEtAnnee(iso: string): string {
  return FORMAT_MOIS.format(ancre(iso));
}

/** Numéro du jour dans le mois, sans zéro initial. */
export function numeroDuJour(iso: string): string {
  return String(ancre(iso).getUTCDate());
}

export function estAujourdhui(iso: string): boolean {
  return iso === aujourdhui();
}

/** Durée en minutes rendue lisible : 45 → « 45 min », 115 → « 1 h 55 ». */
export function dureeLisible(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}

/** Prix en dinars : 250 → « 250 DT ». */
export function prixLisible(prix: number): string {
  return `${prix} DT`;
}

/** Le 1ᵉʳ du mois de `iso`. */
export function premierDuMois(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

/** Le 1ᵉʳ du mois suivant celui de `iso`. */
export function premierDuMoisSuivant(iso: string): string {
  const d = ancre(premierDuMois(iso));
  d.setUTCMonth(d.getUTCMonth() + 1);
  return d.toISOString().slice(0, 10);
}
