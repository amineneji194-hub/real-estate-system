# Estate Growth System

Plateforme d'acquisition et de conversion de leads vendeurs pour les agences
immobilières tunisiennes.

> **Environnement de démonstration.** Tous les leads, conversations, montants,
> témoignages et statistiques du produit sont **fabriqués**. Aucune donnée
> client réelle n'est présente. Voir `src/lib/demo-data.ts`.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de production
npm run typecheck
```

Node 20+ requis.

## Langue

L'interface est en **français (fr-TN)** — la langue des affaires en Tunisie, et
celle dans laquelle un propriétaire vendeur remplira le formulaire. Les montants
sont en dinars, les dates et heures au format 24 h. Le sélecteur de langue des
paramètres est prêt pour l'arabe et l'anglais ; les chaînes vivent aujourd'hui
dans les composants et devront être extraites vers un dictionnaire au moment de
brancher une vraie i18n.

## Les neuf pages

| Route | Rôle |
|---|---|
| `/` | Landing — argumentaire, système, résultats, tarifs, FAQ |
| `/estimation` | Formulaire vendeur en 4 étapes |
| `/merci` | Confirmation + révélation de l'estimation + prise de rendez-vous |
| `/dashboard` | CRM : pipeline vendeurs (tableau + kanban) |
| `/analytics` | Analytics d'acquisition et d'économie unitaire |
| `/rendez-vous` | Agenda d'équipe + page de réservation propriétaire |
| `/whatsapp` | Boîte de réception et séquences de relance |
| `/parametres` | Agence, équipe, automatisations, notifications, intégrations |
| `/admin` | Comptes, revenus, santé système, journal d'audit |

Seules `/` et `/estimation` sont indexables ; tout le reste est `noindex`
(`src/app/robots.ts`).

## Architecture

```
src/
  app/
    (app)/            groupe de routes du produit — sidebar, topbar, bandeau démo
    estimation/       tunnel vendeur (chrome minimal, aucun lien concurrent)
    merci/            page de confirmation
  components/
    ui/               primitives type shadcn (Radix + CVA + Tailwind)
    marketing/        sections de la landing
    app/              coquille produit, en-têtes, tuiles KPI, fiche lead
    charts/           cadre de graphique + graphiques Recharts
    motion/           vocabulaire d'animation partagé
    lead-form/        formulaire multi-étapes et contenu de la page merci
  lib/
    demo-data.ts      jeu de données de démonstration + types (le contrat UI)
    estimate.ts       modèle d'estimation et validations (+216, e-mail)
    format.ts         formatage fr-TN : TND, dates, temps relatif
  hooks/
    use-demo-load.ts  latence simulée — c'est ce qui fait vivre les skeletons
```

### Design system

Tokens OKLCH dans `src/app/globals.css`, parité complète clair/sombre.

La rampe catégorielle des graphiques n'a pas été choisie à l'œil : elle a été
validée par le script `validate_palette.js` (bande de luminosité, plancher de
chroma, séparation daltonisme, contraste). Pire paire adjacente **ΔE 11,8 en
clair et 11,2 en sombre**, pour un plancher exigé de 8. Les pas sombres sont
*sélectionnés* et revalidés contre la surface sombre, pas obtenus par inversion.
Une série passe sous 3:1 contre la surface claire : c'est pourquoi chaque
graphique embarque une légende, des étiquettes et une **vue tableau**.

### Remplacer les données de démonstration

`src/lib/demo-data.ts` est le seul point d'entrée. Les composants sont écrits
contre les **types** exportés (`Lead`, `Appointment`, `WhatsAppThread`…) : au
branchement de l'API, supprimez le module, gardez les types, et remplacez
`useDemoLoad` par votre client de données.

Les actions d'écriture (envoi de message, enregistrement, export) affichent
aujourd'hui un toast marqué « Démonstration » et ne persistent rien.

## Accessibilité

`lang="fr"`, lien d'évitement, un seul `h1` par page, aucun saut de niveau de
titre, focus déplacé et annoncé à chaque étape du formulaire, erreurs en
`role="alert"`, `aria-invalid` + `aria-describedby` sur les champs, tableaux
avec `caption` et `scope`, et respect de `prefers-reduced-motion` dans tout le
vocabulaire d'animation.

## Limites connues

- Aucun backend : pas d'authentification, de persistance ni d'envoi réel.
- Les montants d'estimation viennent d'un modèle client approximatif
  (`estimate.ts`) destiné à afficher une fourchette crédible, pas une
  valorisation.
- `npm audit` signale 3 vulnérabilités hautes, toutes transitives à l'intérieur
  de `next` (`postcss`, `sharp`). Seul un correctif amont les résout ;
  `npm audit fix --force` rétrograderait Next.js en version 9.
