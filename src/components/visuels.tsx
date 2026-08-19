/**
 * Ornement typographique.
 *
 * Les grandes images du site sont désormais des photographies
 * (`src/components/photo.tsx`) ; il ne reste ici que le filet doré qui ponctue
 * les sections.
 */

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
