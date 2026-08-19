"use server";

import { revalidatePath } from "next/cache";

import {
  annuler,
  disponibilites,
  indicateurs,
  rendezVousDuJour,
  reserver,
  semaineVue,
  versVue,
} from "./agenda";
import type {
  IndicateursVue,
  JourDisponible,
  RdvVue,
  RetourReservation,
  RetourSimple,
  SemaineVue,
} from "./types";
import { getPraticienne, getService, praticiennesPour } from "./catalogue";
import { estAdministratrice } from "./auth";
import { nettoyerNom, normaliserTelephone } from "./validation";

/** Actions appelées depuis le tunnel de réservation et depuis l'admin. */

export async function actionDisponibilites(
  serviceId: string,
  praticienneId: string | null,
): Promise<JourDisponible[]> {
  if (!getService(serviceId)) return [];
  if (praticienneId && !getPraticienne(praticienneId)) return [];
  return disponibilites(serviceId, praticienneId);
}

export async function actionReserver(saisie: {
  serviceId: string;
  praticienneId: string | null;
  date: string;
  heure: string;
  prenom: string;
  nom: string;
  telephone: string;
  origine?: "en-ligne" | "salon";
}): Promise<RetourReservation> {
  const service = getService(saisie.serviceId);
  if (!service) return { ok: false, erreur: "Prestation inconnue." };

  if (
    saisie.praticienneId &&
    !praticiennesPour(saisie.serviceId).some((p) => p.id === saisie.praticienneId)
  ) {
    return { ok: false, erreur: "Cette praticienne ne réalise pas cette prestation." };
  }

  const prenom = nettoyerNom(saisie.prenom);
  const nom = nettoyerNom(saisie.nom);
  if (!prenom || !nom) {
    return { ok: false, erreur: "Merci d'indiquer un prénom et un nom valides." };
  }

  const telephone = normaliserTelephone(saisie.telephone);
  if (!telephone) {
    return { ok: false, erreur: "Numéro de téléphone tunisien invalide (8 chiffres)." };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(saisie.date) || !/^\d{2}:\d{2}$/.test(saisie.heure)) {
    return { ok: false, erreur: "Créneau invalide." };
  }

  // Le créneau est revérifié à l'écriture : `reserver` refuse si le rendez-vous
  // a été pris entre l'affichage et la validation.
  const resultat = reserver({
    serviceId: saisie.serviceId,
    praticienneId: saisie.praticienneId,
    date: saisie.date,
    heure: saisie.heure,
    nom: `${prenom} ${nom}`,
    telephone,
    origine: saisie.origine ?? "en-ligne",
  });

  if (!resultat.ok) return resultat;

  revalidatePath("/admin");

  const { rendezVous } = resultat;
  return {
    ok: true,
    reservation: {
      id: rendezVous.id,
      nomComplet: rendezVous.nom,
      telephone: rendezVous.telephone,
      serviceNom: rendezVous.service.nom,
      praticienneNom: rendezVous.praticienne.nom,
      date: rendezVous.date,
      heure: rendezVous.heure,
      duree: rendezVous.service.duree,
      prix: rendezVous.service.prix,
    },
  };
}

/** Réservée à l'admin : création d'un rendez-vous pris au salon ou au téléphone. */
export async function actionReserverAuSalon(saisie: {
  serviceId: string;
  praticienneId: string | null;
  date: string;
  heure: string;
  prenom: string;
  nom: string;
  telephone: string;
}): Promise<RetourReservation> {
  if (!(await estAdministratrice())) {
    return { ok: false, erreur: "Session expirée. Reconnectez-vous." };
  }
  return actionReserver({ ...saisie, origine: "salon" });
}

export async function actionAnnuler(id: number): Promise<RetourSimple> {
  if (!(await estAdministratrice())) {
    return { ok: false, erreur: "Session expirée. Reconnectez-vous." };
  }
  if (!Number.isInteger(id)) return { ok: false, erreur: "Rendez-vous introuvable." };

  const fait = annuler(id);
  if (!fait) return { ok: false, erreur: "Ce rendez-vous est déjà annulé." };

  revalidatePath("/admin");
  return { ok: true };
}

/* ---------------------------------------------------------------- */
/*  Lectures de l'espace salon — toutes protégées par la session      */
/* ---------------------------------------------------------------- */

export async function actionSemaine(lundi: string): Promise<SemaineVue | null> {
  if (!(await estAdministratrice())) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lundi)) return null;
  return semaineVue(lundi);
}

export async function actionJour(date: string): Promise<RdvVue[] | null> {
  if (!(await estAdministratrice())) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return rendezVousDuJour(date).map(versVue);
}

export async function actionIndicateurs(): Promise<IndicateursVue | null> {
  if (!(await estAdministratrice())) return null;
  return indicateurs();
}
