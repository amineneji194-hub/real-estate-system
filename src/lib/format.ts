/**
 * Locale helpers. The product ships in fr-TN: Tunisian agencies conduct
 * business in French, and prices are quoted in dinars.
 * All formatters are memo-free but cheap — Intl instances are cached below.
 */

const currencyFmt = new Intl.NumberFormat("fr-TN", {
  style: "currency",
  currency: "TND",
  maximumFractionDigits: 0,
});

const compactFmt = new Intl.NumberFormat("fr-TN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const numberFmt = new Intl.NumberFormat("fr-TN", { maximumFractionDigits: 0 });

const dateFmt = new Intl.DateTimeFormat("fr-TN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

// fr-TN resolves to a 12-hour clock in most runtimes; Tunisian business
// software is universally 24-hour, so the cycle is pinned explicitly.
const dateTimeFmt = new Intl.DateTimeFormat("fr-TN", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const timeFmt = new Intl.DateTimeFormat("fr-TN", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export const formatCurrency = (value: number) => currencyFmt.format(value);

/** 1 250 000 → "1,3 M DT". Used in KPI tiles where width is tight. */
export function formatCurrencyCompact(value: number) {
  return `${compactFmt.format(value)} DT`;
}

export const formatNumber = (value: number) => numberFmt.format(value);

export const formatPercent = (value: number, digits = 1) =>
  `${value.toFixed(digits).replace(".", ",")} %`;

export const formatDate = (value: string | Date) => dateFmt.format(new Date(value));

export const formatDateTime = (value: string | Date) =>
  dateTimeFmt.format(new Date(value));

export const formatTime = (value: string | Date) => timeFmt.format(new Date(value));

/** Signed delta for trend badges: +12,4 % / −3,1 % */
export function formatDelta(value: number) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(1).replace(".", ",")} %`;
}

/** "il y a 2 h" — relative time in French, tuned for feed/inbox rows. */
export function formatRelative(value: string | Date) {
  const then = new Date(value).getTime();
  const diff = Date.now() - then;
  const minutes = Math.round(diff / 60_000);

  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;

  const days = Math.round(hours / 24);
  if (days < 7) return `il y a ${days} j`;

  return formatDate(value);
}

export function initials(fullName: string) {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
