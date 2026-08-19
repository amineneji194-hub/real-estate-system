/**
 * Types partagés entre le serveur et le client.
 *
 * Un fichier « use server » ne peut exporter que des fonctions asynchrones :
 * les formes de données échangées avec le tunnel de réservation et l'admin
 * vivent donc ici, dans un module neutre importable des deux côtés.
 */

import type { Creneau } from "./slots";

export type JourDisponible = {
  date: string;
  creneaux: Creneau[];
};

export type ReservationConfirmee = {
  id: number;
  nomComplet: string;
  telephone: string;
  serviceNom: string;
  praticienneNom: string;
  date: string;
  heure: string;
  duree: number;
  prix: number;
};

export type RetourReservation =
  | { ok: true; reservation: ReservationConfirmee }
  | { ok: false; erreur: string };

export type RetourSimple = { ok: true } | { ok: false; erreur: string };

/** Un rendez-vous tel qu'affiché dans l'espace salon. */
export type RdvVue = {
  id: number;
  nom: string;
  telephone: string;
  date: string;
  heure: string;
  fin: string;
  statut: "confirme" | "annule";
  origine: "en-ligne" | "salon";
  serviceNom: string;
  categorie: string;
  duree: number;
  prix: number;
  praticienneId: string;
  praticienneNom: string;
};

export type SemaineVue = {
  lundi: string;
  jours: { date: string; parPraticienne: Record<string, RdvVue[]> }[];
};

export type IndicateursVue = {
  rdvAujourdhui: number;
  rdvSemaine: number;
  caPrevuJour: number;
  nouvellesClientesMois: number;
};
