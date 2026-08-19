/**
 * Visuels du site.
 *
 * Le studio n'a pas encore de banque photo exploitable ici : les grandes
 * images sont donc dessinées en SVG — arche, branches d'olivier, vapeur —
 * plutôt que d'afficher des photos de stock qui trahiraient l'identité.
 * Chaque visuel est décoratif et reste hors de l'arbre d'accessibilité ;
 * remplacer par de vraies photos du salon ne demande que de substituer le
 * composant.
 */

type Point = { x: number; y: number };

function surCourbe(a: Point, c: Point, b: Point, t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
  };
}

function angleCourbe(a: Point, c: Point, b: Point, t: number): number {
  const u = 1 - t;
  const dx = 2 * u * (c.x - a.x) + 2 * t * (b.x - c.x);
  const dy = 2 * u * (c.y - a.y) + 2 * t * (b.y - c.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

/** Une branche : tige en courbe douce et feuilles alternées le long du tracé. */
function Branche({
  depart,
  controle,
  arrivee,
  feuilles = 11,
  longueurFeuille = 26,
  couleur,
  epaisseur = 1,
  opacite = 1,
}: {
  depart: Point;
  controle: Point;
  arrivee: Point;
  feuilles?: number;
  longueurFeuille?: number;
  couleur: string;
  epaisseur?: number;
  opacite?: number;
}) {
  const positions = Array.from({ length: feuilles }, (_, i) => {
    const t = 0.12 + (i / (feuilles - 1)) * 0.86;
    return {
      point: surCourbe(depart, controle, arrivee, t),
      angle: angleCourbe(depart, controle, arrivee, t),
      cote: i % 2 === 0 ? 1 : -1,
      // Les feuilles s'affinent vers la pointe.
      echelle: 1 - t * 0.45,
    };
  });

  return (
    <g opacity={opacite} fill="none" stroke={couleur} strokeWidth={epaisseur}>
      <path
        d={`M ${depart.x} ${depart.y} Q ${controle.x} ${controle.y} ${arrivee.x} ${arrivee.y}`}
        strokeLinecap="round"
      />
      {positions.map((f, i) => {
        // Chaque feuille est dessinée depuis l'origine vers +x, puis amenée
        // sur la tige : le groupe porte toute la transformation, ce qui évite
        // de composer une rotation avec un décalage calculé à la main.
        const longueur = longueurFeuille * f.echelle;
        const largeur = longueur * 0.3;
        const inclinaison = f.angle + f.cote * 38;
        return (
          <g
            key={i}
            transform={`translate(${f.point.x} ${f.point.y}) rotate(${inclinaison})`}
          >
            <path
              d={`M 0 0 Q ${longueur * 0.42} ${-largeur} ${longueur} 0 Q ${longueur * 0.42} ${largeur} 0 0`}
              fill={couleur}
              fillOpacity={0.12}
            />
          </g>
        );
      })}
    </g>
  );
}

/** Grande image de la section Mariage : une arche, deux branches, un filet doré. */
export function VisuelMariage({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 800"
      className={className}
      role="presentation"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="mariage-fond" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#F3E8DE" />
          <stop offset="55%" stopColor="#EADCCD" />
          <stop offset="100%" stopColor="#DFD0BE" />
        </linearGradient>
        <linearGradient id="mariage-arche" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBF6EF" />
          <stop offset="100%" stopColor="#F1E6DA" />
        </linearGradient>
        <clipPath id="mariage-clip">
          <path d="M 130 760 L 130 300 A 170 170 0 0 1 470 300 L 470 760 Z" />
        </clipPath>
      </defs>

      <rect width="600" height="800" fill="url(#mariage-fond)" />

      <g clipPath="url(#mariage-clip)">
        <path
          d="M 130 760 L 130 300 A 170 170 0 0 1 470 300 L 470 760 Z"
          fill="url(#mariage-arche)"
        />
        <Branche
          depart={{ x: 150, y: 770 }}
          controle={{ x: 175, y: 520 }}
          arrivee={{ x: 268, y: 300 }}
          couleur="#8FA98B"
          feuilles={16}
          longueurFeuille={62}
          epaisseur={1.1}
          opacite={0.85}
        />
        <Branche
          depart={{ x: 452, y: 770 }}
          controle={{ x: 432, y: 540 }}
          arrivee={{ x: 348, y: 330 }}
          couleur="#8FA98B"
          feuilles={14}
          longueurFeuille={54}
          epaisseur={1.1}
          opacite={0.6}
        />
        <Branche
          depart={{ x: 300, y: 775 }}
          controle={{ x: 305, y: 620 }}
          arrivee={{ x: 336, y: 470 }}
          couleur="#C9A961"
          feuilles={10}
          longueurFeuille={38}
          epaisseur={0.9}
          opacite={0.7}
        />
      </g>

      <path
        d="M 130 760 L 130 300 A 170 170 0 0 1 470 300 L 470 760"
        fill="none"
        stroke="#C9A961"
        strokeWidth="1"
        opacity="0.85"
      />
      <circle cx="300" cy="196" r="4" fill="#C9A961" opacity="0.9" />
      <path d="M 130 760 L 470 760" stroke="#C9A961" strokeWidth="1" opacity="0.85" />
    </svg>
  );
}

/** Image large de la section Hammam : vapeur, coupole, filets dorés. */
export function VisuelHammam({ className }: { className?: string }) {
  const arcs = Array.from({ length: 9 }, (_, i) => 120 + i * 34);

  return (
    <svg
      viewBox="0 0 900 520"
      className={className}
      role="presentation"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="hammam-fond" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EFE9DF" />
          <stop offset="50%" stopColor="#E4DACB" />
          <stop offset="100%" stopColor="#D6C8B6" />
        </linearGradient>
        <radialGradient id="hammam-halo" cx="0.5" cy="0.85" r="0.7">
          <stop offset="0%" stopColor="#FBF6EF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FBF6EF" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="900" height="520" fill="url(#hammam-fond)" />
      <rect width="900" height="520" fill="url(#hammam-halo)" />

      {/* Coupole et ses anneaux concentriques : la lumière d'un hammam. */}
      <g fill="none" stroke="#1A1A18" opacity="0.12">
        {arcs.map((r, i) => (
          <path
            key={r}
            d={`M ${450 - r} 520 A ${r} ${r} 0 0 1 ${450 + r} 520`}
            strokeWidth={i % 3 === 0 ? 1.2 : 0.7}
          />
        ))}
      </g>

      <g fill="none" stroke="#C9A961" opacity="0.75">
        <path d="M 330 520 A 120 120 0 0 1 570 520" strokeWidth="1" />
        <circle cx="450" cy="378" r="5" />
      </g>

      {/* Volutes de vapeur. */}
      <g fill="none" stroke="#8FA98B" strokeWidth="1" opacity="0.5" strokeLinecap="round">
        <path d="M 200 430 C 230 380 170 350 205 300 C 235 258 185 232 210 196" />
        <path d="M 700 450 C 668 402 726 372 692 322 C 662 280 712 254 688 218" />
        <path d="M 118 470 C 142 434 100 414 126 380" opacity="0.7" />
        <path d="M 784 472 C 760 438 800 416 776 384" opacity="0.7" />
      </g>

      <path d="M 0 519 L 900 519" stroke="#C9A961" strokeWidth="1" opacity="0.6" />
    </svg>
  );
}

/**
 * Panneau du hero : une colonne de lumière, un disque doré et une branche.
 * Bord gauche dégradé vers le crème pour se fondre dans la page.
 */
export function VisuelHero({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 900"
      className={className}
      role="presentation"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="hero-fond" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0%" stopColor="#FAF7F2" />
          <stop offset="28%" stopColor="#F2E8DD" />
          <stop offset="100%" stopColor="#E2D4C3" />
        </linearGradient>
        <radialGradient id="hero-lumiere" cx="0.62" cy="0.3" r="0.55">
          <stop offset="0%" stopColor="#FDFAF6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FDFAF6" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="480" height="900" fill="url(#hero-fond)" />
      <rect width="480" height="900" fill="url(#hero-lumiere)" />

      <g fill="none" stroke="#C9A961" opacity="0.7">
        <circle cx="298" cy="268" r="118" strokeWidth="1" />
        <circle cx="298" cy="268" r="150" strokeWidth="0.5" opacity="0.6" />
      </g>

      <Branche
        depart={{ x: 210, y: 900 }}
        controle={{ x: 250, y: 640 }}
        arrivee={{ x: 300, y: 402 }}
        couleur="#8FA98B"
        feuilles={15}
        longueurFeuille={58}
        epaisseur={1}
        opacite={0.9}
      />
      <Branche
        depart={{ x: 402, y: 900 }}
        controle={{ x: 408, y: 720 }}
        arrivee={{ x: 372, y: 560 }}
        couleur="#C9A961"
        feuilles={9}
        longueurFeuille={36}
        epaisseur={0.8}
        opacite={0.55}
      />

      <path d="M 1 0 L 1 900" stroke="#C9A961" strokeWidth="1" opacity="0.35" />
    </svg>
  );
}

/** Petit ornement : filet vertical terminé par un losange. Sépare les blocs. */
export function Ornement({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 72"
      className={className}
      role="presentation"
      aria-hidden="true"
    >
      <path d="M 6 0 L 6 28" stroke="#C9A961" strokeWidth="1" />
      <path d="M 6 34 L 10 38 L 6 42 L 2 38 Z" fill="#C9A961" />
      <path d="M 6 48 L 6 72" stroke="#C9A961" strokeWidth="1" />
    </svg>
  );
}
