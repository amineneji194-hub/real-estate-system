import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";

import { PRATICIENNES, SERVICES } from "./catalogue";
import { peuplerAgenda } from "./seed";

/**
 * Base SQLite locale.
 *
 * Un seul fichier, `data/glow.db`, créé au premier accès. Le schéma et le
 * catalogue sont posés dans la foulée ; l'agenda de démonstration n'est semé
 * que si la table `rendez_vous` est vide, pour ne jamais écraser de vraies
 * réservations.
 */

const CHEMIN_BASE =
  process.env.GLOW_DB_PATH ?? path.join(process.cwd(), "data", "glow.db");

let instance: Database.Database | null = null;

function creerSchema(db: Database.Database) {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS services (
      id         TEXT PRIMARY KEY,
      nom        TEXT NOT NULL,
      categorie  TEXT NOT NULL,
      duree      INTEGER NOT NULL,
      prix       INTEGER NOT NULL,
      ordre      INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS praticiennes (
      id     TEXT PRIMARY KEY,
      nom    TEXT NOT NULL,
      role   TEXT NOT NULL,
      ordre  INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rendez_vous (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      nom            TEXT NOT NULL,
      telephone      TEXT NOT NULL,
      service_id     TEXT NOT NULL REFERENCES services(id),
      praticienne_id TEXT NOT NULL REFERENCES praticiennes(id),
      -- Heure locale de Tunis, format « AAAA-MM-JJ HH:MM ».
      date_heure     TEXT NOT NULL,
      statut         TEXT NOT NULL DEFAULT 'confirme'
                     CHECK (statut IN ('confirme', 'annule')),
      origine        TEXT NOT NULL DEFAULT 'en-ligne'
                     CHECK (origine IN ('en-ligne', 'salon')),
      cree_le        TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_rdv_date
      ON rendez_vous (date_heure);
    CREATE INDEX IF NOT EXISTS idx_rdv_praticienne
      ON rendez_vous (praticienne_id, date_heure);
    CREATE INDEX IF NOT EXISTS idx_rdv_telephone
      ON rendez_vous (telephone);
  `);
}

function synchroniserCatalogue(db: Database.Database) {
  const service = db.prepare(`
    INSERT INTO services (id, nom, categorie, duree, prix, ordre)
    VALUES (@id, @nom, @categorie, @duree, @prix, @ordre)
    ON CONFLICT(id) DO UPDATE SET
      nom = excluded.nom, categorie = excluded.categorie,
      duree = excluded.duree, prix = excluded.prix, ordre = excluded.ordre
  `);
  const praticienne = db.prepare(`
    INSERT INTO praticiennes (id, nom, role, ordre)
    VALUES (@id, @nom, @role, @ordre)
    ON CONFLICT(id) DO UPDATE SET
      nom = excluded.nom, role = excluded.role, ordre = excluded.ordre
  `);

  db.transaction(() => {
    SERVICES.forEach((s, ordre) => service.run({ ...s, ordre }));
    PRATICIENNES.forEach((p, ordre) => praticienne.run({ ...p, ordre }));
  })();
}

export function getDb(): Database.Database {
  if (instance) return instance;

  fs.mkdirSync(path.dirname(CHEMIN_BASE), { recursive: true });
  const db = new Database(CHEMIN_BASE);

  creerSchema(db);
  synchroniserCatalogue(db);

  const { total } = db
    .prepare("SELECT COUNT(*) AS total FROM rendez_vous")
    .get() as { total: number };
  if (total === 0) peuplerAgenda(db);

  instance = db;
  return db;
}
