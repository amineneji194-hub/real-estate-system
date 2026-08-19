# Architecture — Glow & Co

## Deux publics, deux surfaces

| Surface | Pour qui | Routes |
| --- | --- | --- |
| Site public | La cliente qui veut un rendez-vous | `/`, `/reservation` |
| Espace salon | Safa, Rim et Nour | `/admin` |

Le site public ne parle jamais de gestion, et l'espace salon n'est jamais
promu ailleurs que dans le pied de page (lien « Espace salon »). `/admin` est
`noindex` et exclu du `robots.txt` : il affiche les coordonnées des clientes.

## Le moteur de créneaux

Toute la logique horaire vit dans `src/lib/slots.ts`, en fonctions pures, sans
base de données. `src/lib/agenda.ts` lui fournit les occupations lues en base
et applique le résultat. Cette séparation permet au semeur
(`src/lib/seed.ts`) de réutiliser exactement la même règle de collision que la
réservation en ligne.

Les règles, dans l'ordre où elles s'appliquent :

1. **Grille** — un créneau commence à une demi-heure pleine, entre 10 h 00 et
   19 h 00, 7 jours sur 7.
2. **La prestation doit tenir** — `début + durée ≤ 19 h 00`. Un lissage
   protéine (3 h) ne peut donc pas commencer après 16 h 00.
3. **Délai minimum** — aujourd'hui, un créneau n'apparaît que s'il commence au
   moins 60 minutes après l'heure courante (`DELAI_MINIMUM_MIN`).
4. **Compétence** — seules les praticiennes déclarées sur la prestation dans
   `src/lib/catalogue.ts` sont candidates.
5. **Disponibilité** — un créneau ne s'affiche que si au moins une candidate
   est libre sur toute la durée. Les créneaux pris ne sont pas grisés : ils
   n'existent pas.

« Peu importe » n'est pas un cas particulier : c'est l'ensemble complet des
candidates. À l'enregistrement, `praticienneLaMoinsChargee` attribue celle qui
a le moins de minutes réservées ce jour-là.

## Anti-double-réservation

`reserver()` (`src/lib/agenda.ts`) refait le calcul de disponibilité **à
l'intérieur** de la transaction SQLite, juste avant l'`INSERT`. Deux clientes
qui valident le même créneau à la même seconde ne peuvent pas le prendre
toutes les deux : la seconde reçoit « Ce créneau vient d'être pris » et
revient à l'étape 3.

## Le fuseau

Le serveur tourne en UTC, le salon vit en Africa/Tunis. `src/lib/time.ts` est
le seul endroit qui connaît cette différence. En base, `date_heure` est une
**heure locale naïve** au format `AAAA-MM-JJ HH:MM` : ce qui est écrit est ce
qui est lu, sans conversion possible. Les comparaisons de plages se font donc
sur des chaînes, ce qui reste correct grâce au format trié
lexicographiquement.

Ne jamais stocker un `Date` ni un timestamp UTC dans `rendez_vous`.

## Le catalogue est en TypeScript, pas en base

`src/lib/catalogue.ts` est la source de vérité des prestations et des
praticiennes. La base en reçoit une copie (`services`, `praticiennes`) pour
que `rendez_vous` puisse s'y référer par clé étrangère, mais l'affichage lit
toujours le module. Conséquence utile : l'accueil et l'étape 1 de la
réservation sont rendus statiquement, sans toucher la base.

Changer un prix ou une durée se fait dans ce fichier ; la copie en base est
resynchronisée à chaque démarrage.

## Règles visuelles

Le style est celui d'un magazine, pas d'une interface d'administration. Sont
proscrits, y compris dans l'espace salon : les cartes, les ombres, les
bordures de carte, les gris bleutés et les angles arrondis. Les séparations
se font au filet fin (`.filet`, `.filet-or`), les boutons sont rectangulaires
et en capitales espacées.

La palette est volontairement mono-thème (papier crème). Il n'y a pas de mode
sombre, et il n'y en aura pas : ajouter un thème sombre reviendrait à
abandonner l'identité.
