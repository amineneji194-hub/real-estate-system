# Glow & Co

Site et réservation en ligne du studio Hair & Make-up Glow & Co, à Hammam-Lif
(Tunisie). Next.js 16, TypeScript, Tailwind v4, SQLite (better-sqlite3),
Framer Motion.

## À LIRE EN PREMIER

**`docs/ARCHITECTURE.md`** — le moteur de créneaux, le fuseau horaire et la
place du catalogue. Ne touchez pas à `src/lib/slots.ts`, `src/lib/time.ts` ni
au tunnel de réservation sans l'avoir lu.

## Invariants

- Français (fr-TN), dinars, horaires 24 h.
- **Créneaux** : pas de 30 min, 10 h – 19 h, 7 j/7, la prestation doit tenir
  avant la fermeture, les créneaux pris ne s'affichent pas. Toute la logique
  est pure et vit dans `src/lib/slots.ts` — le semeur et la réservation
  partagent la même règle de collision, ne la dupliquez pas.
- **Heures locales naïves** : `rendez_vous.date_heure` est au format
  `AAAA-MM-JJ HH:MM`, heure de Tunis. Jamais de `Date` ni de timestamp UTC en
  base. `src/lib/time.ts` est le seul module qui connaît le fuseau.
- **Le catalogue est en TypeScript** (`src/lib/catalogue.ts`), pas en base.
  Prix, durées et compétences se modifient là ; la base est resynchronisée au
  démarrage.
- **Disponibilité revérifiée dans la transaction** d'écriture. Ne
  court-circuitez jamais `reserver()` par un `INSERT` direct.
- Données fictives (avis, agenda semé) toujours signalées comme telles. Aucun
  chiffre inventé présenté comme réel.
- **Photos** : `public/photos/` contient des images de banque, pas le studio.
  Elles passent toutes par `src/components/photo.tsx` — un seul endroit à
  changer le jour où Safa fournit ses propres photos. Ne jamais les présenter
  comme des photos de Glow & Co.

## Style

Magazine de mariage, pas tableau de bord SaaS. **Interdits partout, admin
compris** : cartes, ombres, bordures de carte, gris bleutés, angles arrondis.

- Papier crème `#FAF7F2`, encre `#1A1A18`, sauge `#8FA98B`, doré `#C9A961`
  pour les filets.
- Titres serif Playfair, hero 72 px desktop / 40 px mobile.
- Sections espacées de 140 px desktop, 80 px mobile (`.section`).
- Labels en petites capitales espacées : « 01 — PRESTATIONS » (`.label`).
- Boutons rectangulaires, fins, en capitales (`.bouton`).
- Mobile-first, barre « Réserver » fixe en bas sur mobile
  (`BarreReservation`) — les pages qui l'affichent réservent `pb-[5.5rem]`.
- Mono-thème assumé : pas de mode sombre.
- Vérifier desktop **et** mobile après chaque changement visuel.

## Commandes

```bash
npm run dev
npx tsc --noEmit
npm run build
```

Après chaque changement qui fonctionne : commit avec un message clair.
