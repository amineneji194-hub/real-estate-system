/**
 * Moteur de créneaux — logique pure, sans base de données.
 *
 * Règles du studio : pas de 30 minutes, de 10 h à 19 h, 7 j/7. Un créneau
 * n'existe que si la prestation entière tient avant la fermeture, et il
 * disparaît dès qu'aucune praticienne compétente n'est libre sur toute la
 * durée. Les créneaux déjà passés du jour ne sont jamais proposés.
 */

import { DELAI_MINIMUM_MIN, FERMETURE, OUVERTURE, PAS } from "./salon";
import { versHeure } from "./time";

export type Occupation = {
  praticienneId: string;
  /** Minutes depuis minuit. */
  debut: number;
  fin: number;
};

export type Creneau = {
  /** « 14:30 » */
  heure: string;
  debut: number;
  /** Praticiennes réellement libres sur ce créneau. */
  praticiennes: string[];
};

/** Débuts possibles pour une durée donnée, fermeture comprise. */
export function debutsPossibles(duree: number): number[] {
  const debuts: number[] = [];
  for (let d = OUVERTURE; d + duree <= FERMETURE; d += PAS) debuts.push(d);
  return debuts;
}

function chevauche(a1: number, a2: number, b1: number, b2: number): boolean {
  return a1 < b2 && b1 < a2;
}

export function praticienneEstLibre(
  occupations: Occupation[],
  praticienneId: string,
  debut: number,
  duree: number,
): boolean {
  const fin = debut + duree;
  return !occupations.some(
    (o) =>
      o.praticienneId === praticienneId && chevauche(debut, fin, o.debut, o.fin),
  );
}

export type OptionsCreneaux = {
  duree: number;
  /** Praticiennes compétentes pour la prestation. */
  eligibles: string[];
  /** Filtre sur une praticienne précise, ou `null` pour « Peu importe ». */
  praticienneId?: string | null;
  occupations: Occupation[];
  /**
   * Minutes écoulées aujourd'hui, si la date demandée est aujourd'hui.
   * `null` pour un jour futur : tous les créneaux restent ouverts.
   */
  maintenant?: number | null;
};

export function creneauxDisponibles({
  duree,
  eligibles,
  praticienneId = null,
  occupations,
  maintenant = null,
}: OptionsCreneaux): Creneau[] {
  const candidates = praticienneId
    ? eligibles.filter((id) => id === praticienneId)
    : eligibles;
  if (candidates.length === 0) return [];

  const planchers =
    maintenant === null ? OUVERTURE : Math.max(OUVERTURE, maintenant + DELAI_MINIMUM_MIN);

  return debutsPossibles(duree)
    .filter((debut) => debut >= planchers)
    .map((debut) => ({
      heure: versHeure(debut),
      debut,
      praticiennes: candidates.filter((id) =>
        praticienneEstLibre(occupations, id, debut, duree),
      ),
    }))
    .filter((creneau) => creneau.praticiennes.length > 0);
}

/**
 * Choisit la praticienne pour un créneau réservé en « Peu importe » :
 * la moins chargée du jour, l'ordre du studio départageant les ex æquo.
 */
export function praticienneLaMoinsChargee(
  candidates: string[],
  occupations: Occupation[],
): string {
  let choisie = candidates[0];
  let minimum = Number.POSITIVE_INFINITY;

  for (const id of candidates) {
    const charge = occupations
      .filter((o) => o.praticienneId === id)
      .reduce((total, o) => total + (o.fin - o.debut), 0);
    if (charge < minimum) {
      minimum = charge;
      choisie = id;
    }
  }

  return choisie;
}
