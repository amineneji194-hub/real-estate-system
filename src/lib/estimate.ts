import type { PropertyType, SellTimeline } from "@/lib/demo-data";

/**
 * Front-end estimation model.
 *
 * DEMO: in production this call goes to the pricing service, which blends
 * comparable transactions, listing history and a per-district index. The
 * client-side approximation below exists so the form can show a credible
 * range instantly — the number a seller sees is always presented as a
 * range, never as a firm valuation.
 */

/** Indicative TND per m², by governorate/city. */
export const PRICE_INDEX: Record<string, number> = {
  Tunis: 3100,
  "La Marsa": 4600,
  Gammarth: 5400,
  Ariana: 2700,
  "Ben Arous": 2200,
  Sousse: 2500,
  Sfax: 2100,
  Hammamet: 3300,
  Nabeul: 2000,
  Monastir: 2400,
  Bizerte: 1850,
  Djerba: 2900,
};

const TYPE_FACTOR: Record<PropertyType, number> = {
  appartement: 1,
  villa: 1.18,
  duplex: 1.08,
  terrain: 0.42,
  local: 0.92,
};

export type Condition = "neuf" | "bon" | "rafraichir" | "renover";

const CONDITION_FACTOR: Record<Condition, number> = {
  neuf: 1.12,
  bon: 1,
  rafraichir: 0.9,
  renover: 0.78,
};

export interface EstimateInput {
  city: string;
  propertyType: PropertyType;
  surface: number;
  rooms: number;
  condition: Condition;
}

export interface EstimateResult {
  low: number;
  mid: number;
  high: number;
  pricePerSqm: number;
}

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

export function estimateValue({
  city,
  propertyType,
  surface,
  rooms,
  condition,
}: EstimateInput): EstimateResult {
  const base = PRICE_INDEX[city] ?? 2400;
  // Extra rooms add a little beyond raw surface; terrain ignores them.
  const roomBonus = propertyType === "terrain" ? 1 : 1 + Math.max(0, rooms - 2) * 0.018;

  const pricePerSqm = base * TYPE_FACTOR[propertyType] * CONDITION_FACTOR[condition] * roomBonus;
  const mid = pricePerSqm * Math.max(1, surface);

  return {
    low: roundTo(mid * 0.91, 5000),
    mid: roundTo(mid, 5000),
    high: roundTo(mid * 1.09, 5000),
    pricePerSqm: Math.round(pricePerSqm),
  };
}

/**
 * Intent score, 0–100. Mirrors the server-side scoring engine so the
 * seller-facing form and the CRM agree on what "hot" means.
 */
export function intentScore({
  timeline,
  value,
  hasEmail,
  condition,
}: {
  timeline: SellTimeline;
  value: number;
  hasEmail: boolean;
  condition: Condition;
}) {
  let score = 40;
  score += { immediat: 26, "3mois": 16, "6mois": 6, exploration: -8 }[timeline];
  score += value > 900_000 ? 12 : value > 450_000 ? 7 : 2;
  score += hasEmail ? 5 : 0;
  score += condition === "neuf" || condition === "bon" ? 4 : 0;
  return Math.max(5, Math.min(99, Math.round(score)));
}

/* ------------------------------------------------------------------ */
/*  Validation                                                         */
/* ------------------------------------------------------------------ */

/** Tunisian mobile/landline: 8 digits, optional +216 / 00216 prefix. */
export function normalisePhone(raw: string) {
  return raw.replace(/[\s.\-()]/g, "");
}

export function isValidTunisianPhone(raw: string) {
  const value = normalisePhone(raw);
  return /^(?:\+216|00216)?[2-59]\d{7}$/.test(value);
}

export function formatTunisianPhone(raw: string) {
  const digits = normalisePhone(raw).replace(/^(?:\+216|00216)/, "");
  const parts = [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 8)].filter(Boolean);
  return parts.join(" ");
}

export function isValidEmail(raw: string) {
  if (!raw) return true; // optional field
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(raw.trim());
}
