import Image from "next/image";

/**
 * Photographies du site.
 *
 * Ce sont pour l'instant des images de banque (Unsplash — voir
 * `public/photos/CREDITS.md`), choisies pour rester dans la palette crème du
 * studio. Elles sont destinées à être remplacées par les photos réelles de
 * Glow & Co : il suffit d'écraser les fichiers de `public/photos/` en gardant
 * les mêmes noms, puis de corriger les dimensions et les textes alternatifs
 * ci-dessous.
 */

const PHOTOS = {
  hero: {
    src: "/photos/hero.jpg",
    width: 1200,
    height: 1560,
    alt: "Mise en boucles au fer à friser sur une longue chevelure châtain, en studio de coiffure.",
  },
  atelier: {
    src: "/photos/atelier.jpg",
    width: 1000,
    height: 1000,
    alt: "Pinceau doré posé sur un pot de fard poudré rose.",
  },
  ongles: {
    src: "/photos/ongles.jpg",
    width: 1000,
    height: 1000,
    alt: "Main aux ongles manucurés en pose gel, sur une maille écrue.",
  },
  mariage: {
    src: "/photos/mariage.jpg",
    width: 1200,
    height: 1600,
    alt: "Mariée tenant un bouquet de roses pêche et d'eucalyptus devant sa robe brodée.",
  },
  hammam: {
    src: "/photos/hammam.jpg",
    width: 2000,
    height: 1120,
    alt: "Modelage aux pierres chaudes, fleurs blanches posées le long du dos.",
  },
} as const;

export type NomPhoto = keyof typeof PHOTOS;

export function Photo({
  nom,
  className,
  sizes,
  priority = false,
}: {
  nom: NomPhoto;
  className?: string;
  /** Indispensable : les images sont toutes rendues en `object-cover`. */
  sizes: string;
  priority?: boolean;
}) {
  const photo = PHOTOS[nom];

  return (
    <span className={`photo relative block overflow-hidden ${className ?? ""}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        priority={priority}
        className="h-full w-full object-cover"
      />
    </span>
  );
}

/** Photo encadrée d'un filet doré décalé — traitement réservé au mariage. */
export function PhotoEncadree(props: Parameters<typeof Photo>[0]) {
  return (
    <div className="relative">
      <Photo {...props} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 border border-gold/55 md:-inset-5"
      />
    </div>
  );
}
