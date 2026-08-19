/**
 * Catalogue du salon — source de vérité.
 *
 * Les prestations et les praticiennes changent rarement : elles vivent ici en
 * TypeScript, ce qui garde la page d'accueil et l'étape 1 de la réservation
 * entièrement statiques. `src/lib/db.ts` recopie ce catalogue dans les tables
 * `services` et `praticiennes` au premier démarrage, pour que les rendez-vous
 * puissent s'y référer proprement.
 */

export type Categorie =
  | "Cheveux"
  | "Make-up"
  | "Ongles"
  | "Visage"
  | "Microblading"
  | "Hammam & Spa";

export type Service = {
  id: string;
  nom: string;
  categorie: Categorie;
  /** Durée de la prestation, en minutes. */
  duree: number;
  /** Prix en dinars tunisiens. */
  prix: number;
  /** Praticiennes capables de réaliser la prestation. */
  praticiennes: string[];
  /** Une ligne de contexte, affichée dans la liste éditoriale. */
  note?: string;
};

export type Praticienne = {
  id: string;
  nom: string;
  role: string;
};

export const CATEGORIES: Categorie[] = [
  "Cheveux",
  "Make-up",
  "Ongles",
  "Visage",
  "Microblading",
  "Hammam & Spa",
];

export const PRATICIENNES: Praticienne[] = [
  { id: "safa", nom: "Safa", role: "Fondatrice · make-up & mariée" },
  { id: "rim", nom: "Rim", role: "Coiffure & couleur" },
  { id: "nour", nom: "Nour", role: "Ongles & soins" },
];

export const SERVICES: Service[] = [
  {
    id: "brushing",
    nom: "Brushing",
    categorie: "Cheveux",
    duree: 45,
    prix: 35,
    praticiennes: ["rim", "safa"],
    note: "Lavage, soin léger et mise en forme",
  },
  {
    id: "coupe-brushing",
    nom: "Coupe + brushing",
    categorie: "Cheveux",
    duree: 60,
    prix: 50,
    praticiennes: ["rim", "safa"],
    note: "Diagnostic, coupe et finition",
  },
  {
    id: "coloration",
    nom: "Coloration",
    categorie: "Cheveux",
    duree: 115,
    prix: 90,
    praticiennes: ["rim"],
    note: "Couleur sur mesure, brushing inclus",
  },
  {
    id: "lissage-proteine",
    nom: "Lissage protéine",
    categorie: "Cheveux",
    duree: 180,
    prix: 250,
    praticiennes: ["rim"],
    note: "Sans formol, tenue plusieurs mois",
  },
  {
    id: "soin-capillaire",
    nom: "Soin capillaire",
    categorie: "Cheveux",
    duree: 45,
    prix: 45,
    praticiennes: ["rim"],
    note: "Rituel profond, cheveux abîmés ou colorés",
  },
  {
    id: "makeup-soiree",
    nom: "Make-up soirée",
    categorie: "Make-up",
    duree: 60,
    prix: 80,
    praticiennes: ["safa"],
    note: "Teint longue tenue, regard travaillé",
  },
  {
    id: "makeup-mariee",
    nom: "Make-up mariée",
    categorie: "Make-up",
    duree: 120,
    prix: 250,
    praticiennes: ["safa"],
    note: "Essai possible, tenue toute la journée",
  },
  {
    id: "manucure-gel",
    nom: "Manucure gel",
    categorie: "Ongles",
    duree: 75,
    prix: 55,
    praticiennes: ["nour"],
    note: "Pose gel, finition brillante",
  },
  {
    id: "pedicure",
    nom: "Pédicure",
    categorie: "Ongles",
    duree: 60,
    prix: 45,
    praticiennes: ["nour"],
    note: "Bain, soin complet et vernis",
  },
  {
    id: "soin-visage",
    nom: "Soin du visage",
    categorie: "Visage",
    duree: 60,
    prix: 70,
    praticiennes: ["nour"],
    note: "Nettoyage, gommage, masque adapté",
  },
  {
    id: "microblading",
    nom: "Microblading",
    categorie: "Microblading",
    duree: 120,
    prix: 350,
    praticiennes: ["safa"],
    note: "Dessin poil à poil, retouche à 1 mois",
  },
  {
    id: "hammam-spa-aroussa",
    nom: "Hammam Spa Aroussa",
    categorie: "Hammam & Spa",
    duree: 180,
    prix: 200,
    praticiennes: ["nour"],
    note: "Le rituel complet de la mariée",
  },
];

const SERVICES_PAR_ID = new Map(SERVICES.map((s) => [s.id, s]));
const PRATICIENNES_PAR_ID = new Map(PRATICIENNES.map((p) => [p.id, p]));

export function getService(id: string): Service | undefined {
  return SERVICES_PAR_ID.get(id);
}

export function getPraticienne(id: string): Praticienne | undefined {
  return PRATICIENNES_PAR_ID.get(id);
}

export function servicesParCategorie(): { categorie: Categorie; services: Service[] }[] {
  return CATEGORIES.map((categorie) => ({
    categorie,
    services: SERVICES.filter((s) => s.categorie === categorie),
  })).filter((groupe) => groupe.services.length > 0);
}

/** Praticiennes éligibles pour une prestation, dans l'ordre du studio. */
export function praticiennesPour(serviceId: string): Praticienne[] {
  const service = getService(serviceId);
  if (!service) return [];
  return PRATICIENNES.filter((p) => service.praticiennes.includes(p.id));
}
