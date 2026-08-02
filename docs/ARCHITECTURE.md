# Estate Growth System — architecture de référence

> Ce document est la source de vérité sur **qui** utilise **quoi**.
> À lire avant toute modification de navigation, de CTA ou de tunnel.

## Le brief d'origine

Produit premium de génération de leads pour les **agences immobilières
tunisiennes**. Objectif : qu'un dirigeant d'agence qui ouvre le site croie
immédiatement à une solution d'entreprise valant plusieurs milliers de dinars.
Style Stripe / Linear / Vercel / Apple. Next.js, TypeScript, Tailwind,
shadcn/ui, Framer Motion, Lucide. Neuf pages. Responsive, animations de
chargement, skeletons, thème clair/sombre, composants réutilisables, données
de démonstration clairement marquées, graphiques soignés, typographie premium,
espacement, accessibilité, SEO, copy de conversion.

## L'erreur d'architecture à ne jamais reproduire

**Il y a deux audiences distinctes, et elles ne doivent jamais partager un
tunnel.**

| | Audience A | Audience B |
|---|---|---|
| Qui | Dirigeant d'agence immobilière | Propriétaire vendeur |
| Rôle | **Client** — il paie l'abonnement | **Lead** — il est le produit livré au client |
| Entre par | `/` (landing marketing) | Le tunnel déployé de l'agence |
| Veut | Des mandats, des preuves, un tarif | Connaître la valeur de son bien |
| Convertit vers | **Souscription / démo commerciale** | Estimation puis rendez-vous |
| Paie | 590 – 1 200 DT / mois | Rien |

Le défaut initial : **tous** les CTA de la landing (héro, les trois boutons de
tarif, « Parler à un expert », CTA final) pointaient vers `/estimation`.
Un dirigeant d'agence cliquant « Choisir Growth » atterrissait sur un
formulaire lui demandant « Quel bien souhaitez-vous estimer ? ».

Autrement dit : **la page qui vend le produit n'avait aucune destination
d'achat.** Les neuf pages du brief décrivent le produit livré à l'agence ;
aucune ne convertit l'agence elle-même.

## Règle de routage

```
AUDIENCE A — dirigeant d'agence (notre client)
  /                    landing
  /demarrer            souscription / demande de démo   ← destination de TOUS
                       ?plan=starter|growth|enterprise     les CTA commerciaux
  /demarrer/merci      confirmation commerciale

AUDIENCE B — propriétaire vendeur (le lead de notre client)
  /estimation          formulaire vendeur
  /merci               confirmation vendeur
  /rendez-vous         réservation du créneau

PRODUIT — ce que l'agence utilise une fois cliente (accès démo)
  /dashboard  /analytics  /rendez-vous  /whatsapp  /parametres  /admin
```

### Conséquences concrètes

1. Tout CTA commercial de la landing va vers `/demarrer`, jamais vers
   `/estimation`.
2. Le bouton d'un plan transmet le plan choisi : `/demarrer?plan=growth`, et
   la page de souscription le pré-sélectionne.
3. `/estimation` reste accessible depuis la landing **uniquement** comme
   aperçu, via un libellé explicite du type « Voir le formulaire que
   rempliront vos vendeurs ». Dans ce cas la page affiche un bandeau
   « Aperçu — voici ce que verront vos futurs vendeurs » avec un retour vers
   `/demarrer`.
4. `/demarrer` est un formulaire **B2B**, pas une copie du formulaire vendeur.
   Champs attendus : nom de l'agence, interlocuteur, fonction, téléphone,
   e-mail professionnel, ville / gouvernorat, nombre de négociateurs, volume
   de leads actuel, outil utilisé aujourd'hui.

## Invariants produit

- Interface en français (fr-TN), dinars tunisiens, horaires 24 h.
- Toute donnée fictive est visiblement marquée « démo ». Aucun chiffre inventé
  n'est présenté comme un résultat réel — ni statistique de performance, ni
  témoignage, ni référence de dossier.
- La palette des graphiques est validée pour le daltonisme et le contraste.
  Ne pas modifier les tokens `--chart-*` sans revalider.
- Chaque graphique conserve sa légende et sa vue tableau.
- Clair et sombre, desktop et mobile, à chaque changement.

## Deux bases de code existent

| | Next.js (ce dépôt) | Lovable |
|---|---|---|
| Stack | Next.js 16 | TanStack Start |
| Direction artistique | indigo, sobre | ambre / serif italique |
| Estimation instantanée | oui | non |
| Marquage démo | toutes les pages | corrigé le 02/08/2026 |

Elles divergent à chaque correction. **Il faut en choisir une.**
