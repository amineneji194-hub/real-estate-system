import "server-only";

import { getDb } from "./db";
import {
  getPraticienne,
  getService,
  praticiennesPour,
  type Praticienne,
  type Service,
} from "./catalogue";
import type { JourDisponible, RdvVue, SemaineVue } from "./types";
import {
  creneauxDisponibles,
  praticienneEstLibre,
  praticienneLaMoinsChargee,
  type Occupation,
} from "./slots";
import { JOURS_RESERVABLES } from "./salon";
import {
  ajouterJours,
  assembler,
  aujourdhui,
  decouper,
  lundiDeLaSemaine,
  maintenantEnMinutes,
  premierDuMois,
  premierDuMoisSuivant,
  prochainsJours,
  versHeure,
  versMinutes,
} from "./time";

/** Accès aux rendez-vous. Tout ce qui touche la base passe par ici. */

export type RendezVous = {
  id: number;
  nom: string;
  telephone: string;
  serviceId: string;
  praticienneId: string;
  date: string;
  heure: string;
  statut: "confirme" | "annule";
  origine: "en-ligne" | "salon";
  service: Service;
  praticienne: Praticienne;
};

type Ligne = {
  id: number;
  nom: string;
  telephone: string;
  service_id: string;
  praticienne_id: string;
  date_heure: string;
  statut: "confirme" | "annule";
  origine: "en-ligne" | "salon";
};

function hydrater(ligne: Ligne): RendezVous | null {
  const service = getService(ligne.service_id);
  const praticienne = getPraticienne(ligne.praticienne_id);
  if (!service || !praticienne) return null;

  const { date, heure } = decouper(ligne.date_heure);
  return {
    id: ligne.id,
    nom: ligne.nom,
    telephone: ligne.telephone,
    serviceId: ligne.service_id,
    praticienneId: ligne.praticienne_id,
    date,
    heure,
    statut: ligne.statut,
    origine: ligne.origine,
    service,
    praticienne,
  };
}

function lignesEntre(debut: string, fin: string): RendezVous[] {
  const lignes = getDb()
    .prepare(
      `SELECT id, nom, telephone, service_id, praticienne_id, date_heure, statut, origine
         FROM rendez_vous
        WHERE date_heure >= ? AND date_heure < ?
        ORDER BY date_heure ASC`,
    )
    .all(`${debut} 00:00`, `${fin} 00:00`) as Ligne[];

  return lignes.map(hydrater).filter((r): r is RendezVous => r !== null);
}

/** Occupations confirmées d'une journée, en minutes depuis minuit. */
export function occupationsDuJour(date: string): Occupation[] {
  return lignesEntre(date, ajouterJours(date, 1))
    .filter((r) => r.statut === "confirme")
    .map((r) => {
      const debut = versMinutes(r.heure);
      return { praticienneId: r.praticienneId, debut, fin: debut + r.service.duree };
    });
}

/**
 * Les créneaux réservables sur les 14 prochains jours pour une prestation,
 * éventuellement restreints à une praticienne.
 */
export function disponibilites(
  serviceId: string,
  praticienneId: string | null,
): JourDisponible[] {
  const service = getService(serviceId);
  if (!service) return [];

  const eligibles = praticiennesPour(serviceId).map((p) => p.id);
  const jour = aujourdhui();
  const maintenant = maintenantEnMinutes();

  return prochainsJours(JOURS_RESERVABLES, jour).map((date) => ({
    date,
    creneaux: creneauxDisponibles({
      duree: service.duree,
      eligibles,
      praticienneId,
      occupations: occupationsDuJour(date),
      maintenant: date === jour ? maintenant : null,
    }),
  }));
}

export type DemandeReservation = {
  serviceId: string;
  /** `null` pour « Peu importe ». */
  praticienneId: string | null;
  date: string;
  heure: string;
  nom: string;
  telephone: string;
  origine?: "en-ligne" | "salon";
};

export type ResultatReservation =
  | { ok: true; rendezVous: RendezVous }
  | { ok: false; erreur: string };

/**
 * Enregistre un rendez-vous. La disponibilité est revérifiée à l'intérieur de
 * la transaction : deux clientes qui valident le même créneau à la seconde près
 * ne peuvent pas le prendre toutes les deux.
 */
export function reserver(demande: DemandeReservation): ResultatReservation {
  const service = getService(demande.serviceId);
  if (!service) return { ok: false, erreur: "Prestation inconnue." };

  const eligibles = praticiennesPour(demande.serviceId).map((p) => p.id);
  if (demande.praticienneId && !eligibles.includes(demande.praticienneId)) {
    return { ok: false, erreur: "Cette praticienne ne réalise pas cette prestation." };
  }

  const debut = versMinutes(demande.heure);
  if (Number.isNaN(debut)) return { ok: false, erreur: "Heure invalide." };

  const db = getDb();

  const transaction = db.transaction((): ResultatReservation => {
    const occupations = occupationsDuJour(demande.date);
    const candidates = (
      demande.praticienneId ? [demande.praticienneId] : eligibles
    ).filter((id) => praticienneEstLibre(occupations, id, debut, service.duree));

    if (candidates.length === 0) {
      return {
        ok: false,
        erreur: "Ce créneau vient d'être pris. Choisissez-en un autre.",
      };
    }

    const praticienneId = praticienneLaMoinsChargee(candidates, occupations);
    const info = db
      .prepare(
        `INSERT INTO rendez_vous
           (nom, telephone, service_id, praticienne_id, date_heure, statut, origine, cree_le)
         VALUES (?, ?, ?, ?, ?, 'confirme', ?, ?)`,
      )
      .run(
        demande.nom,
        demande.telephone,
        demande.serviceId,
        praticienneId,
        assembler(demande.date, demande.heure),
        demande.origine ?? "en-ligne",
        assembler(aujourdhui(), "00:00"),
      );

    const ligne = db
      .prepare(
        `SELECT id, nom, telephone, service_id, praticienne_id, date_heure, statut, origine
           FROM rendez_vous WHERE id = ?`,
      )
      .get(info.lastInsertRowid) as Ligne;

    const rendezVous = hydrater(ligne);
    return rendezVous
      ? { ok: true, rendezVous }
      : { ok: false, erreur: "Enregistrement impossible." };
  });

  return transaction();
}

export function annuler(id: number): boolean {
  const info = getDb()
    .prepare("UPDATE rendez_vous SET statut = 'annule' WHERE id = ? AND statut = 'confirme'")
    .run(id);
  return info.changes > 0;
}

export function rendezVousDuJour(date: string): RendezVous[] {
  return lignesEntre(date, ajouterJours(date, 1));
}

export type Semaine = {
  lundi: string;
  jours: { date: string; parPraticienne: Record<string, RendezVous[]> }[];
};

export function semaine(lundi: string): Semaine {
  const tous = lignesEntre(lundi, ajouterJours(lundi, 7));

  const jours = Array.from({ length: 7 }, (_, i) => {
    const date = ajouterJours(lundi, i);
    const parPraticienne: Record<string, RendezVous[]> = {};
    for (const rdv of tous) {
      if (rdv.date !== date) continue;
      (parPraticienne[rdv.praticienneId] ??= []).push(rdv);
    }
    return { date, parPraticienne };
  });

  return { lundi, jours };
}

export type Indicateurs = {
  rdvAujourdhui: number;
  rdvSemaine: number;
  caPrevuJour: number;
  nouvellesClientesMois: number;
};

export function indicateurs(): Indicateurs {
  const jour = aujourdhui();
  const lundi = lundiDeLaSemaine(jour);

  const duJour = rendezVousDuJour(jour).filter((r) => r.statut === "confirme");
  const deLaSemaine = lignesEntre(lundi, ajouterJours(lundi, 7)).filter(
    (r) => r.statut === "confirme",
  );

  const debutMois = premierDuMois(jour);
  const finMois = premierDuMoisSuivant(jour);

  // Une cliente est « nouvelle ce mois » si son tout premier rendez-vous
  // au studio tombe dans le mois courant.
  const { total } = getDb()
    .prepare(
      `SELECT COUNT(*) AS total FROM (
         SELECT telephone, MIN(date_heure) AS premier
           FROM rendez_vous
          WHERE statut = 'confirme'
          GROUP BY telephone
       ) WHERE premier >= ? AND premier < ?`,
    )
    .get(`${debutMois} 00:00`, `${finMois} 00:00`) as { total: number };

  return {
    rdvAujourdhui: duJour.length,
    rdvSemaine: deLaSemaine.length,
    caPrevuJour: duJour.reduce((somme, r) => somme + r.service.prix, 0),
    nouvellesClientesMois: total,
  };
}

/** Projection d'un rendez-vous vers la forme envoyée au client. */
export function versVue(rdv: RendezVous): RdvVue {
  return {
    id: rdv.id,
    nom: rdv.nom,
    telephone: rdv.telephone,
    date: rdv.date,
    heure: rdv.heure,
    fin: versHeure(versMinutes(rdv.heure) + rdv.service.duree),
    statut: rdv.statut,
    origine: rdv.origine,
    serviceNom: rdv.service.nom,
    categorie: rdv.service.categorie,
    duree: rdv.service.duree,
    prix: rdv.service.prix,
    praticienneId: rdv.praticienne.id,
    praticienneNom: rdv.praticienne.nom,
  };
}

export function semaineVue(lundi: string): SemaineVue {
  const brute = semaine(lundi);
  return {
    lundi: brute.lundi,
    jours: brute.jours.map((jour) => ({
      date: jour.date,
      parPraticienne: Object.fromEntries(
        Object.entries(jour.parPraticienne).map(([id, liste]) => [
          id,
          liste.map(versVue),
        ]),
      ),
    })),
  };
}
