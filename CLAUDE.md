# Estate Growth System

Plateforme d'acquisition de leads vendeurs pour les agences immobilières
tunisiennes. Next.js 16, TypeScript, Tailwind v4, Radix/shadcn, Framer Motion,
Recharts.

## À LIRE EN PREMIER

**`docs/ARCHITECTURE.md`** — qui est l'audience de quelle page, et la règle de
routage. Ne modifiez aucun CTA, aucune navigation et aucun tunnel sans l'avoir
lu. L'erreur la plus coûteuse déjà commise sur ce projet y est décrite.

## Résumé de la règle

Deux audiences, deux tunnels, jamais mélangés :

- **Dirigeant d'agence** (notre client, il paie) : `/` → `/demarrer`
- **Propriétaire vendeur** (le lead livré au client) : `/estimation` → `/merci`
  → `/rendez-vous`

Un CTA commercial ne pointe jamais vers `/estimation`.

## Invariants

- Français (fr-TN), dinars, horaires 24 h.
- Données fictives toujours marquées « démo ». Aucun chiffre inventé présenté
  comme réel.
- Tokens `--chart-*` validés daltonisme/contraste : ne pas modifier sans
  revalider. Chaque graphique garde légende + vue tableau.
- Vérifier clair ET sombre, desktop ET mobile.

## Commandes

```bash
npm run dev
npx tsc --noEmit
npm run build
```

Après chaque changement qui fonctionne : commit avec un message clair.
