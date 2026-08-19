import type Database from "better-sqlite3";

import { PRATICIENNES, SERVICES, getService } from "./catalogue";
import { praticienneEstLibre, type Occupation } from "./slots";
import { FERMETURE, OUVERTURE, PAS } from "./salon";
import {
  ajouterJours,
  assembler,
  aujourdhui,
  jourDeSemaine,
  versHeure,
} from "./time";

/**
 * Agenda de démonstration.
 *
 * Deux blocs, semés une seule fois, à la création de la base :
 *
 *  1. 40 rendez-vous sur les 14 prochains jours — c'est l'agenda que voient
 *     la page de réservation et l'admin. Répartition volontairement inégale :
 *     samedis pleins, mardis matin creux, quelques trous ailleurs.
 *  2. Un historique des mois précédents, pour que les indicateurs de l'admin
 *     (« nouvelles clientes ce mois » en particulier) reposent sur de vraies
 *     anciennes clientes plutôt que sur un fichier vierge.
 *
 * Le tirage est déterministe : même base, même agenda.
 */

const PRENOMS = [
  "Ines", "Rania", "Mariem", "Sarra", "Yasmine", "Emna", "Amira", "Farah",
  "Syrine", "Nesrine", "Dorra", "Hiba", "Ghada", "Olfa", "Asma", "Salma",
  "Chaima", "Rahma", "Khouloud", "Wafa", "Imen", "Sana", "Nadia", "Aya",
  "Maram", "Eya", "Takwa", "Meriem", "Amel", "Sonia",
];

const NOMS = [
  "Ben Salah", "Trabelsi", "Gharbi", "Jelassi", "Bouzid", "Chaabane", "Mejri",
  "Hamdi", "Karoui", "Ben Amor", "Sassi", "Ayari", "Ben Youssef", "Zouari",
  "Msakni", "Dridi", "Ferchichi", "Ben Romdhane", "Khelifi", "Nasri",
];

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
function generateur(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Alea = () => number;

function entier(alea: Alea, max: number): number {
  return Math.floor(alea() * max);
}

function choisir<T>(alea: Alea, liste: T[]): T {
  return liste[entier(alea, liste.length)];
}

function choisirPondere<T>(alea: Alea, liste: T[], poids: number[]): T {
  const total = poids.reduce((s, p) => s + p, 0);
  let tirage = alea() * total;
  for (let i = 0; i < liste.length; i += 1) {
    tirage -= poids[i];
    if (tirage <= 0) return liste[i];
  }
  return liste[liste.length - 1];
}

type Cliente = { nom: string; telephone: string; fidele: boolean };

function construireClientes(alea: Alea): Cliente[] {
  const vues = new Set<string>();
  const clientes: Cliente[] = [];

  while (clientes.length < 34) {
    const nom = `${choisir(alea, PRENOMS)} ${choisir(alea, NOMS)}`;
    if (vues.has(nom)) continue;
    vues.add(nom);

    const prefixe = choisir(alea, ["20", "22", "23", "24", "25", "26", "27", "28", "29", "50", "52", "53", "54", "55", "56", "58", "90", "92", "93", "94", "95", "96", "97", "98", "99"]);
    const reste = String(entier(alea, 1_000_000)).padStart(6, "0");
    clientes.push({
      nom,
      telephone: `${prefixe} ${reste.slice(0, 3)} ${reste.slice(3)}`,
      // Un peu moins de la moitié du fichier a déjà une histoire avec le studio.
      fidele: clientes.length % 5 < 2,
    });
  }

  return clientes;
}

/** Poids par jour de la semaine — 0 = dimanche … 6 = samedi. */
const POIDS_JOUR = [0.9, 0.8, 0.55, 1.0, 1.1, 1.35, 1.9];

/** Prestations les plus demandées en premier ; le lissage et le microblading restent rares. */
const POIDS_SERVICE: Record<string, number> = {
  brushing: 5,
  "coupe-brushing": 4,
  coloration: 2.5,
  "lissage-proteine": 0.8,
  "soin-capillaire": 1.6,
  "makeup-soiree": 2.4,
  "makeup-mariee": 0.9,
  "manucure-gel": 3.2,
  pedicure: 2,
  "soin-visage": 1.8,
  microblading: 0.7,
  "hammam-spa-aroussa": 0.8,
};

/** Poids horaire : creux du déjeuner, fin d'après-midi chargée. */
function poidsHoraire(debut: number, jour: number): number {
  const heure = debut / 60;
  let poids = 1;
  if (heure < 12) poids = 1.1;
  else if (heure < 14) poids = 0.6;
  else if (heure < 17) poids = 1.2;
  else poids = 1.5;
  // Mardi matin : le studio tourne au ralenti.
  if (jour === 2 && heure < 13) poids *= 0.15;
  return poids;
}

type Insertion = {
  nom: string;
  telephone: string;
  service_id: string;
  praticienne_id: string;
  date_heure: string;
  statut: "confirme" | "annule";
  origine: "en-ligne" | "salon";
  cree_le: string;
};

/** Répartit `total` rendez-vous sur `jours` en respectant les poids du calendrier. */
function repartir(jours: string[], total: number): number[] {
  const poids = jours.map((j) => POIDS_JOUR[jourDeSemaine(j)]);
  const somme = poids.reduce((s, p) => s + p, 0);
  const parts = poids.map((p) => (p / somme) * total);
  const compte = parts.map(Math.floor);

  let reste = total - compte.reduce((s, c) => s + c, 0);
  const ordre = parts
    .map((p, i) => ({ i, frac: p - Math.floor(p) }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; reste > 0; k += 1, reste -= 1) {
    compte[ordre[k % ordre.length].i] += 1;
  }

  return compte;
}

function placerJournee(
  alea: Alea,
  date: string,
  cible: number,
  clientes: Cliente[],
  occupations: Occupation[],
  statutAnnule: () => boolean,
): Insertion[] {
  const jour = jourDeSemaine(date);
  const poses: Insertion[] = [];
  const debuts: number[] = [];
  for (let d = OUVERTURE; d < FERMETURE; d += PAS) debuts.push(d);

  let tentatives = 0;
  while (poses.length < cible && tentatives < cible * 12) {
    tentatives += 1;

    const service = choisirPondere(
      alea,
      SERVICES,
      SERVICES.map((s) => POIDS_SERVICE[s.id] ?? 1),
    );
    const possibles = debuts.filter((d) => d + service.duree <= FERMETURE);
    if (possibles.length === 0) continue;

    const debut = choisirPondere(
      alea,
      possibles,
      possibles.map((d) => poidsHoraire(d, jour)),
    );
    const libres = service.praticiennes.filter((id) =>
      praticienneEstLibre(occupations, id, debut, service.duree),
    );
    if (libres.length === 0) continue;

    const praticienneId = choisir(alea, libres);
    const cliente = choisir(alea, clientes);
    const annule = statutAnnule();

    occupations.push({
      praticienneId,
      debut,
      fin: debut + service.duree,
    });

    poses.push({
      nom: cliente.nom,
      telephone: cliente.telephone,
      service_id: service.id,
      praticienne_id: praticienneId,
      date_heure: assembler(date, versHeure(debut)),
      statut: annule ? "annule" : "confirme",
      origine: alea() < 0.62 ? "en-ligne" : "salon",
      cree_le: assembler(
        ajouterJours(date, -(1 + entier(alea, 12))),
        versHeure(9 * 60 + entier(alea, 12) * 30),
      ),
    });
  }

  return poses;
}

function agendaAVenir(alea: Alea, clientes: Cliente[]): Insertion[] {
  const depart = aujourdhui();
  const jours = Array.from({ length: 14 }, (_, i) => ajouterJours(depart, i));
  const cibles = repartir(jours, 40);

  // Deux ou trois annulations sur l'ensemble : un agenda réel en compte toujours.
  let restantAnnuler = 3;
  const statutAnnule = () => {
    if (restantAnnuler > 0 && alea() < 0.075) {
      restantAnnuler -= 1;
      return true;
    }
    return false;
  };

  return jours.flatMap((date, i) =>
    placerJournee(alea, date, cibles[i], clientes, [], statutAnnule),
  );
}

/**
 * Historique : les clientes fidèles ont déjà un passé au studio, les autres
 * découvrent Glow & Co ce mois-ci. C'est ce qui donne du sens à l'indicateur
 * « nouvelles clientes ce mois ».
 */
function historique(alea: Alea, clientes: Cliente[]): Insertion[] {
  const depart = aujourdhui();
  const poses: Insertion[] = [];

  for (const cliente of clientes.filter((c) => c.fidele)) {
    const visites = 1 + entier(alea, 3);
    for (let v = 0; v < visites; v += 1) {
      // Entre 5 semaines et 8 mois en arrière : jamais dans le mois courant.
      const recul = 35 + entier(alea, 210);
      const date = ajouterJours(depart, -recul);
      const service = choisirPondere(
        alea,
        SERVICES,
        SERVICES.map((s) => POIDS_SERVICE[s.id] ?? 1),
      );
      const debut = OUVERTURE + entier(alea, (FERMETURE - OUVERTURE - service.duree) / PAS + 1) * PAS;

      poses.push({
        nom: cliente.nom,
        telephone: cliente.telephone,
        service_id: service.id,
        praticienne_id: choisir(alea, service.praticiennes),
        date_heure: assembler(date, versHeure(debut)),
        statut: "confirme",
        origine: alea() < 0.5 ? "en-ligne" : "salon",
        cree_le: assembler(ajouterJours(date, -(2 + entier(alea, 10))), "11:00"),
      });
    }
  }

  return poses;
}

export function peuplerAgenda(db: Database.Database): void {
  const alea = generateur(20190614);
  const clientes = construireClientes(alea);

  const lignes = [...historique(alea, clientes), ...agendaAVenir(alea, clientes)].filter(
    (ligne) => getService(ligne.service_id) !== undefined,
  );

  const inserer = db.prepare(`
    INSERT INTO rendez_vous
      (nom, telephone, service_id, praticienne_id, date_heure, statut, origine, cree_le)
    VALUES
      (@nom, @telephone, @service_id, @praticienne_id, @date_heure, @statut, @origine, @cree_le)
  `);

  db.transaction(() => {
    for (const ligne of lignes) inserer.run(ligne);
  })();
}

/** Exporté pour la vérification manuelle du semis. */
export const PRATICIENNES_SEMEES = PRATICIENNES.map((p) => p.id);
