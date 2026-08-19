# Glow & Co — réservation en ligne

Site et application de réservation du **studio Glow & Co**, Hair & Make-up à
Hammam-Lif (Boumhal Bel Air, Ben Arous), fondé en 2019 par Safa Lazrag.

Tout est en français (fr-TN), les prix sont en dinars et les horaires en
format 24 h.

## Ce que contient l'application

| Route | Contenu |
| --- | --- |
| `/` | Page éditoriale : hero, carte des prestations, mariage, Hammam Spa Aroussa, avis, infos pratiques |
| `/reservation` | Tunnel en 4 étapes — prestation → praticienne → créneau → coordonnées, puis confirmation WhatsApp |
| `/admin` | Espace salon : vue du jour, 4 indicateurs, vue semaine par praticienne, création et annulation |

## Démarrer

```bash
npm install
npm run dev          # http://localhost:3000
```

Au premier démarrage, `data/glow.db` est créée, le catalogue y est copié et un
agenda de démonstration est semé (voir plus bas). Le dossier `data/` est
ignoré par git : supprimez le fichier pour repartir d'un agenda neuf.

Autres commandes :

```bash
npx tsc --noEmit     # vérification des types
npm run build        # build de production
npm start            # serveur de production
```

## Accès à l'espace salon

`/admin` est protégé par un compte unique, celui du studio. En développement,
les identifiants par défaut sont rappelés sous le formulaire de connexion.

**Avant toute mise en ligne**, définissez ces trois variables :

Par défaut (développement uniquement) : `safa.lazrag@glowandco.tn` /
`GlowAndCo2026`.

```bash
ADMIN_EMAIL=...        # identifiant de connexion
ADMIN_PASSWORD=...     # mot de passe
ADMIN_SECRET=...       # clé de signature du cookie de session (chaîne aléatoire longue)
```

Sans elles, l'application démarre sur des identifiants publics et un secret de
signature connu : n'importe qui peut ouvrir une session. La session dure huit
heures et vit dans un cookie `httpOnly`, signé en HMAC-SHA256.

Variable optionnelle : `GLOW_DB_PATH` déplace le fichier SQLite.

## Base de données

SQLite, via `better-sqlite3`, dans un fichier local.

```
services      (id, nom, categorie, duree, prix, ordre)
praticiennes  (id, nom, role, ordre)
rendez_vous   (id, nom, telephone, service_id, praticienne_id,
               date_heure, statut, origine, cree_le)
```

`services` et `praticiennes` sont une copie de `src/lib/catalogue.ts`,
resynchronisée à chaque démarrage : **modifiez le fichier TypeScript**, pas la
base. `date_heure` est une heure locale de Tunis au format
`AAAA-MM-JJ HH:MM` ; `statut` vaut `confirme` ou `annule` — une annulation ne
supprime jamais la ligne.

## Règles de réservation

- Créneaux toutes les 30 minutes, de 10 h à 19 h, 7 jours sur 7.
- La prestation doit tenir avant la fermeture : un lissage de 3 h ne peut pas
  commencer après 16 h.
- Les créneaux déjà pris ne sont pas grisés, ils n'apparaissent pas.
- Aujourd'hui, seuls les créneaux à plus d'une heure sont proposés.
- 14 jours ouverts à la réservation, aujourd'hui compris.
- « Peu importe » est proposé en premier et sélectionné par défaut : il ouvre
  le plus de créneaux, et le studio attribue à l'enregistrement la praticienne
  la moins chargée du jour.
- La disponibilité est revérifiée dans la transaction d'écriture : deux
  clientes ne peuvent pas prendre le même créneau.

Les détails et les invariants sont dans [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Données de démonstration

Le semis (`src/lib/seed.ts`) est déterministe et pose deux blocs :

- **40 rendez-vous sur les 14 prochains jours** — l'agenda que voient la
  réservation et l'espace salon. Répartition volontairement inégale : samedis
  chargés, mardis matin quasi vides, quelques trous ailleurs, trois
  annulations.
- **Un historique des mois précédents** — sans lui, l'indicateur « nouvelles
  clientes ce mois » compterait tout le fichier. Les clientes fidèles ont un
  passé au studio, les autres découvrent Glow & Co ce mois-ci.

Prénoms et numéros sont fictifs.

## À remplacer avant la mise en ligne

- **Les avis clientes** (`AVIS` dans `src/app/page.tsx`) sont des exemples, et
  la page le dit explicitement. Mettez les vrais avis Instagram ou Google.
- **Les photographies** de `public/photos/` sont des images de banque sous
  licence Unsplash : elles ne montrent pas le studio. Écrasez les fichiers en
  gardant les mêmes noms, puis corrigez dimensions et textes alternatifs dans
  `src/components/photo.tsx`. Le détail des sources est dans
  [`public/photos/CREDITS.md`](public/photos/CREDITS.md).
- **Le domaine** `SITE_URL` dans `src/app/layout.tsx` alimente les métadonnées,
  le sitemap et le robots.txt.
- **Les identifiants de l'espace salon** (voir plus haut).

## Limites connues

- La base est un **fichier local**. Sur un hébergement sans disque persistant,
  ou réparti sur plusieurs instances, les rendez-vous seraient perdus ou
  désynchronisés. Pour un déploiement de ce type, remplacer `src/lib/db.ts`
  par un Postgres géré — le reste du code ne connaît la base qu'à travers
  `src/lib/agenda.ts`.
- La confirmation WhatsApp est un **lien pré-rempli** : c'est la cliente qui
  envoie le message. Aucun message n'est émis automatiquement, et donc aucun
  rappel automatique la veille du rendez-vous.
- Le rendez-vous est enregistré **avant** l'envoi WhatsApp : une cliente qui
  n'appuie pas sur le bouton occupe quand même son créneau. C'est voulu — le
  studio voit la réservation dans tous les cas — mais cela suppose de
  surveiller les rendez-vous non confirmés.
- L'espace salon a un compte unique et partagé : pas de trace de qui a créé ou
  annulé quoi.

## Pile technique

Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS v4,
Framer Motion pour les apparitions, Radix Dialog pour la modale de l'admin,
SQLite via `better-sqlite3`. Polices Playfair Display et Inter.
