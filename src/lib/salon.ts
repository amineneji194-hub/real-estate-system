/** Constantes du studio : identité, horaires, contact. */

export const SALON = {
  nom: "Glow & Co",
  baseline: "Studio Hair & Make-up",
  fondee: 2019,
  fondatrice: "Safa Lazrag",
  adresse: "Boumhal Bel Air (près de la station Shell)",
  ville: "Hammam-Lif, Ben Arous",
  telephone: "29 340 101",
  telephoneInternational: "21629340101",
  instagram: "glowandco1",
  instagramUrl: "https://instagram.com/glowandco1",
  horaires: "7j/7 · 10h – 19h",
  fuseau: "Africa/Tunis",
} as const;

/** Ouverture, fermeture et pas de réservation, en minutes depuis minuit. */
export const OUVERTURE = 10 * 60;
export const FERMETURE = 19 * 60;
export const PAS = 30;

/** Nombre de jours ouverts à la réservation, aujourd'hui compris. */
export const JOURS_RESERVABLES = 14;

/** Délai minimum entre maintenant et le début d'un créneau réservable. */
export const DELAI_MINIMUM_MIN = 60;

export function lienWhatsApp(message: string): string {
  return `https://wa.me/${SALON.telephoneInternational}?text=${encodeURIComponent(message)}`;
}

export function lienTelephone(): string {
  return `tel:+${SALON.telephoneInternational}`;
}
