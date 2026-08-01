/**
 * ─────────────────────────────────────────────────────────────────────
 *  DEMO DATASET — NOT REAL DATA
 * ─────────────────────────────────────────────────────────────────────
 *  Every record below is fabricated for the product demo. Names, phone
 *  numbers, addresses and figures are invented; phone numbers use the
 *  +216 2x xxx xxx shape but are not assigned to anyone.
 *
 *  Nothing here should ever be promoted to a production seed. When the
 *  real API lands, delete this module and keep the exported types —
 *  they are the contract the UI is built against.
 * ─────────────────────────────────────────────────────────────────────
 */

export const IS_DEMO_DATA = true;

/* ---------------------------------------------------------------- */
/*  Deterministic pseudo-random source                              */
/*  A fixed seed keeps charts stable across renders and reloads —   */
/*  a demo that reshuffles on every navigation reads as broken.     */
/* ---------------------------------------------------------------- */

function mulberry32(seed: number) {
  let a = seed;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20_260_801);
const between = (min: number, max: number) => min + rand() * (max - min);
const intBetween = (min: number, max: number) => Math.round(between(min, max));

const DAY = 86_400_000;
const HOUR = 3_600_000;

/** Anchored to load time so "il y a 2 h" stays believable in a live demo. */
const now = () => Date.now();
const daysAgo = (d: number, jitterHours = 0) =>
  new Date(now() - d * DAY - jitterHours * HOUR).toISOString();
const daysAhead = (d: number, atHour = 10, atMinute = 0) => {
  const date = new Date(now() + d * DAY);
  date.setHours(atHour, atMinute, 0, 0);
  return date.toISOString();
};

/* ---------------------------------------------------------------- */
/*  Types — the contract the UI is written against                  */
/* ---------------------------------------------------------------- */

export type LeadStatus =
  | "nouveau"
  | "contacte"
  | "qualifie"
  | "rdv"
  | "mandat"
  | "perdu";

export type LeadSource =
  | "facebook"
  | "instagram"
  | "google"
  | "referral"
  | "direct"
  | "tiktok";

export type PropertyType = "appartement" | "villa" | "terrain" | "local" | "duplex";

export type SellTimeline = "immediat" | "3mois" | "6mois" | "exploration";

export interface LeadNote {
  id: string;
  author: string;
  body: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  reference: string;
  fullName: string;
  phone: string;
  email: string;
  city: string;
  district: string;
  propertyType: PropertyType;
  surface: number;
  rooms: number;
  estimatedValue: number;
  timeline: SellTimeline;
  motivation: string;
  source: LeadSource;
  status: LeadStatus;
  /** 0–100 intent score produced by the scoring engine. */
  score: number;
  assignedTo: string;
  createdAt: string;
  lastActivityAt: string;
  tags: string[];
  notes: LeadNote[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: "Directeur" | "Négociateur" | "Assistante" | "Analyste";
  email: string;
  phone: string;
  active: boolean;
  leadsAssigned: number;
  mandatesWon: number;
  responseMinutes: number;
}

export type AppointmentType = "estimation" | "visite" | "signature" | "appel";
export type AppointmentStatus = "confirme" | "en_attente" | "annule" | "termine";

export interface Appointment {
  id: string;
  leadId: string;
  leadName: string;
  phone: string;
  type: AppointmentType;
  status: AppointmentStatus;
  start: string;
  durationMinutes: number;
  address: string;
  agent: string;
  estimatedValue: number;
}

export interface WhatsAppMessage {
  id: string;
  direction: "in" | "out";
  body: string;
  at: string;
  status: "envoye" | "livre" | "lu";
  automated?: boolean;
}

export interface WhatsAppThread {
  id: string;
  leadId: string;
  contact: string;
  phone: string;
  city: string;
  stage: LeadStatus;
  unread: number;
  sequence: string | null;
  sequenceStep: number;
  messages: WhatsAppMessage[];
}

export interface AgencyAccount {
  id: string;
  name: string;
  city: string;
  plan: "Starter" | "Growth" | "Enterprise";
  seats: number;
  mrr: number;
  leadsThisMonth: number;
  status: "actif" | "essai" | "suspendu";
  joinedAt: string;
  health: number;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
  severity: "info" | "attention" | "critique";
}

/* ---------------------------------------------------------------- */
/*  Reference vocabulary                                            */
/* ---------------------------------------------------------------- */

export const CITIES = [
  "Tunis",
  "La Marsa",
  "Ariana",
  "Ben Arous",
  "Sousse",
  "Sfax",
  "Hammamet",
  "Nabeul",
  "Monastir",
  "Bizerte",
  "Djerba",
  "Gammarth",
] as const;

export const DISTRICTS: Record<string, string[]> = {
  Tunis: ["Le Bardo", "Menzah 6", "El Manar 2", "Mutuelleville", "Lafayette"],
  "La Marsa": ["Marsa Plage", "Sidi Daoud", "Cité Erriadh", "Marsa Corniche"],
  Ariana: ["Ennasr 2", "Riadh Andalous", "Borj Louzir", "Soukra"],
  "Ben Arous": ["Ezzahra", "Hammam Lif", "Mourouj 5", "Radès"],
  Sousse: ["Sahloul", "Khezama Est", "Port El Kantaoui", "Corniche"],
  Sfax: ["Route El Ain", "Chihia", "Sakiet Ezzit", "Centre-ville"],
  Hammamet: ["Yasmine Hammamet", "Mrezga", "Barraket Essahel"],
  Nabeul: ["Dar Chaabane", "Beni Khiar", "Centre"],
  Monastir: ["Skanes", "Ksar Hellal", "Centre"],
  Bizerte: ["Corniche", "Zarzouna", "Menzel Jemil"],
  Djerba: ["Houmt Souk", "Midoun", "Aghir"],
  Gammarth: ["Gammarth Supérieur", "Baie des Singes", "Les Côtes"],
};

const FIRST_NAMES = [
  "Mohamed", "Amine", "Sarra", "Youssef", "Ines", "Karim", "Nadia", "Hichem",
  "Rania", "Slim", "Emna", "Walid", "Leila", "Bilel", "Dorra", "Aymen",
  "Mariem", "Sofiene", "Ahlem", "Nizar", "Salma", "Tarek", "Olfa", "Ramzi",
];

const LAST_NAMES = [
  "Ben Salah", "Trabelsi", "Jelassi", "Bouazizi", "Khelifi", "Gharbi",
  "Mansouri", "Chaabane", "Ayari", "Hamdi", "Zouari", "Belhadj",
  "Sassi", "Ferchichi", "Mejri", "Ouali", "Bennour", "Dridi",
];

const MOTIVATIONS = [
  "Achat d'un bien plus grand",
  "Succession familiale",
  "Départ à l'étranger",
  "Besoin de liquidité",
  "Investissement locatif à arbitrer",
  "Rapprochement du lieu de travail",
  "Divorce / séparation de biens",
  "Retraite et déménagement côtier",
];

const TAG_POOL = [
  "Prix négociable", "Exclusivité possible", "Bien vacant", "Locataire en place",
  "Titre bleu", "Acte notarié prêt", "Rappel demandé", "Décideur unique",
  "Co-indivision", "Financement acquéreur OK",
];

/* ---------------------------------------------------------------- */
/*  Team                                                            */
/* ---------------------------------------------------------------- */

export const TEAM: TeamMember[] = [
  {
    id: "u_01", name: "Amine Neji", role: "Directeur",
    email: "amine@demo-agence.tn", phone: "+216 20 000 001",
    active: true, leadsAssigned: 46, mandatesWon: 11, responseMinutes: 7,
  },
  {
    id: "u_02", name: "Sarra Ben Amor", role: "Négociateur",
    email: "sarra@demo-agence.tn", phone: "+216 20 000 002",
    active: true, leadsAssigned: 58, mandatesWon: 14, responseMinutes: 4,
  },
  {
    id: "u_03", name: "Hichem Gharbi", role: "Négociateur",
    email: "hichem@demo-agence.tn", phone: "+216 20 000 003",
    active: true, leadsAssigned: 51, mandatesWon: 9, responseMinutes: 12,
  },
  {
    id: "u_04", name: "Ines Chaabane", role: "Assistante",
    email: "ines@demo-agence.tn", phone: "+216 20 000 004",
    active: true, leadsAssigned: 29, mandatesWon: 3, responseMinutes: 6,
  },
  {
    id: "u_05", name: "Nizar Ayari", role: "Analyste",
    email: "nizar@demo-agence.tn", phone: "+216 20 000 005",
    active: false, leadsAssigned: 0, mandatesWon: 0, responseMinutes: 0,
  },
];

/* ---------------------------------------------------------------- */
/*  Leads                                                           */
/* ---------------------------------------------------------------- */

const STATUS_WEIGHTS: [LeadStatus, number][] = [
  ["nouveau", 0.22], ["contacte", 0.24], ["qualifie", 0.18],
  ["rdv", 0.14], ["mandat", 0.11], ["perdu", 0.11],
];

const SOURCE_WEIGHTS: [LeadSource, number][] = [
  ["facebook", 0.36], ["instagram", 0.19], ["google", 0.21],
  ["referral", 0.11], ["direct", 0.08], ["tiktok", 0.05],
];

function weightedPick<T>(weights: [T, number][]): T {
  const roll = rand();
  let acc = 0;
  for (const [value, weight] of weights) {
    acc += weight;
    if (roll <= acc) return value;
  }
  return weights[weights.length - 1][0];
}

const pick = <T,>(list: readonly T[]): T => list[Math.floor(rand() * list.length)];

/** Price per m² by city — rough 2026 market bands, in TND. */
const PRICE_PER_SQM: Record<string, number> = {
  Tunis: 3100, "La Marsa": 4600, Gammarth: 5400, Ariana: 2700,
  "Ben Arous": 2200, Sousse: 2500, Sfax: 2100, Hammamet: 3300,
  Nabeul: 2000, Monastir: 2400, Bizerte: 1850, Djerba: 2900,
};

const TYPE_MULTIPLIER: Record<PropertyType, number> = {
  appartement: 1, villa: 1.18, duplex: 1.08, terrain: 0.42, local: 0.92,
};

function phoneNumber(i: number) {
  const prefix = ["20", "22", "24", "25", "26", "27", "28", "29", "50", "55", "98", "99"][i % 12];
  const body = String(100000 + ((i * 76543) % 899999));
  return `+216 ${prefix} ${body.slice(0, 3)} ${body.slice(3)}`;
}

function scoreFor(status: LeadStatus, timeline: SellTimeline, value: number) {
  let score = 34;
  score += { nouveau: 0, contacte: 8, qualifie: 20, rdv: 30, mandat: 40, perdu: -14 }[status];
  score += { immediat: 22, "3mois": 13, "6mois": 5, exploration: -6 }[timeline];
  score += value > 900_000 ? 10 : value > 450_000 ? 5 : 0;
  return Math.max(4, Math.min(99, Math.round(score + between(-6, 6))));
}

function buildLeads(count: number): Lead[] {
  const leads: Lead[] = [];

  for (let i = 0; i < count; i += 1) {
    const city = pick(CITIES);
    const district = pick(DISTRICTS[city]);
    const propertyType = weightedPick<PropertyType>([
      ["appartement", 0.44], ["villa", 0.23], ["terrain", 0.14],
      ["duplex", 0.11], ["local", 0.08],
    ]);
    const surface =
      propertyType === "terrain" ? intBetween(200, 1400)
      : propertyType === "villa" ? intBetween(180, 460)
      : intBetween(65, 210);

    const rooms = propertyType === "terrain" ? 0 : intBetween(2, 6);
    const raw = surface * PRICE_PER_SQM[city] * TYPE_MULTIPLIER[propertyType];
    const estimatedValue = Math.round((raw * between(0.9, 1.12)) / 5000) * 5000;

    const timeline = weightedPick<SellTimeline>([
      ["immediat", 0.24], ["3mois", 0.33], ["6mois", 0.26], ["exploration", 0.17],
    ]);
    const status = weightedPick(STATUS_WEIGHTS);
    const createdDaysAgo = Math.round(between(0, 74));
    const assignee = TEAM[intBetween(0, 3)];

    const tags = Array.from(
      new Set(Array.from({ length: intBetween(0, 3) }, () => pick(TAG_POOL))),
    );

    const noteCount = status === "nouveau" ? 0 : intBetween(1, 3);
    const notes: LeadNote[] = Array.from({ length: noteCount }, (_, n) => ({
      id: `n_${i}_${n}`,
      author: assignee.name,
      body: pick([
        "Premier contact téléphonique. Propriétaire réceptif, souhaite une estimation écrite.",
        "Le bien est en indivision avec deux frères — accord de principe obtenu.",
        "Prix espéré supérieur au marché d'environ 12 %. Argumentaire comparatif préparé.",
        "Visite d'estimation planifiée. Prévoir le dossier de diagnostics.",
        "Relance WhatsApp envoyée, réponse positive attendue cette semaine.",
        "Propriétaire déjà en contact avec une agence concurrente, exclusivité à défendre.",
      ]),
      createdAt: daysAgo(Math.max(0, createdDaysAgo - n * 2), intBetween(1, 20)),
    }));

    leads.push({
      id: `ld_${String(i + 1).padStart(4, "0")}`,
      reference: `EGS-${2600 + i}`,
      fullName: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      phone: phoneNumber(i),
      email: `contact${i + 1}@exemple-demo.tn`,
      city,
      district,
      propertyType,
      surface,
      rooms,
      estimatedValue,
      timeline,
      motivation: pick(MOTIVATIONS),
      source: weightedPick(SOURCE_WEIGHTS),
      status,
      score: scoreFor(status, timeline, estimatedValue),
      assignedTo: assignee.name,
      createdAt: daysAgo(createdDaysAgo, intBetween(0, 23)),
      lastActivityAt: daysAgo(Math.max(0, createdDaysAgo - intBetween(0, 4)), intBetween(0, 23)),
      tags,
      notes,
    });
  }

  return leads.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export const LEADS: Lead[] = buildLeads(64);

/* ---------------------------------------------------------------- */
/*  Appointments                                                    */
/* ---------------------------------------------------------------- */

function buildAppointments(): Appointment[] {
  const candidates = LEADS.filter(
    (l) => l.status === "rdv" || l.status === "mandat" || l.status === "qualifie",
  );
  const types: AppointmentType[] = ["estimation", "visite", "signature", "appel"];
  const hours = [9, 10, 11, 14, 15, 16, 17, 18];

  const appointments: Appointment[] = [];
  let i = 0;

  // Spread across three weeks — a week either side of today plus the current
  // one — with 2–4 slots a day, which is what a working agency agenda
  // actually looks like. Sundays stay closed.
  for (let offset = -7; offset <= 13 && i < candidates.length; offset += 1) {
    const date = new Date(now() + offset * DAY);
    if (date.getDay() === 0) continue;

    const perDay = 2 + ((offset + 7) % 3);

    for (let slot = 0; slot < perDay && i < candidates.length; slot += 1) {
      const lead = candidates[i];
      const hour = hours[(i * 3 + slot) % hours.length];

      appointments.push({
        id: `apt_${String(i + 1).padStart(3, "0")}`,
        leadId: lead.id,
        leadName: lead.fullName,
        phone: lead.phone,
        type: types[i % 4],
        status:
          offset < 0
            ? "termine"
            : i % 7 === 3
              ? "en_attente"
              : i % 11 === 5
                ? "annule"
                : "confirme",
        start: daysAhead(offset, hour, i % 2 ? 30 : 0),
        durationMinutes: [30, 45, 60, 90][i % 4],
        address: `${lead.district}, ${lead.city}`,
        agent: lead.assignedTo,
        estimatedValue: lead.estimatedValue,
      });

      i += 1;
    }
  }

  return appointments;
}

export const APPOINTMENTS: Appointment[] = buildAppointments();

/* ---------------------------------------------------------------- */
/*  WhatsApp threads                                                */
/* ---------------------------------------------------------------- */

const SEQUENCES = [
  "Relance J+1 — nouveau lead",
  "Nurturing 6 mois",
  "Confirmation de rendez-vous",
  "Réactivation lead froid",
];

function buildThreads(): WhatsAppThread[] {
  const picked = LEADS.filter((l) => l.status !== "perdu").slice(0, 14);

  return picked.map((lead, i) => {
    const base = 4 + (i % 4);
    const messages: WhatsAppMessage[] = [];

    messages.push({
      id: `m_${i}_0`,
      direction: "out",
      automated: true,
      body: `Bonjour ${lead.fullName.split(" ")[0]}, ici ${lead.assignedTo} de l'agence. Merci pour votre demande d'estimation pour votre ${lead.propertyType} à ${lead.district}. Je peux vous proposer un créneau cette semaine — quel moment vous arrange ?`,
      at: daysAgo(base, 9),
      status: "lu",
    });

    messages.push({
      id: `m_${i}_1`,
      direction: "in",
      body: pick([
        "Bonjour, oui je suis intéressé. Plutôt en fin de journée si possible.",
        "Bonjour. Quel est le tarif de votre service ?",
        "Merci pour votre retour. Je peux jeudi après-midi.",
        "Bonjour, je souhaite d'abord connaître une fourchette de prix.",
      ]),
      at: daysAgo(base, 7),
      status: "lu",
    });

    messages.push({
      id: `m_${i}_2`,
      direction: "out",
      body: pick([
        "L'estimation est entièrement gratuite et sans engagement. Je vous propose jeudi à 17h00, cela vous convient ?",
        `Sur ${lead.district}, les biens comparables se négocient entre ${Math.round((lead.estimatedValue * 0.92) / 1000)}k et ${Math.round((lead.estimatedValue * 1.06) / 1000)}k DT. Je vous confirme le chiffre exact après la visite.`,
        "Parfait, je bloque le créneau et vous envoie la confirmation par SMS.",
      ]),
      at: daysAgo(base, 5),
      status: "lu",
    });

    if (i % 3 !== 0) {
      messages.push({
        id: `m_${i}_3`,
        direction: "in",
        body: pick([
          "Très bien, c'est noté. À jeudi.",
          "Le prix me semble bas par rapport à ce qu'on m'a dit ailleurs.",
          "Est-ce que vous gérez aussi les documents chez le notaire ?",
        ]),
        at: daysAgo(Math.max(0, base - 2), 3),
        status: "lu",
      });
    }

    const unread = i % 4 === 1 ? intBetween(1, 3) : 0;

    return {
      id: `wa_${String(i + 1).padStart(3, "0")}`,
      leadId: lead.id,
      contact: lead.fullName,
      phone: lead.phone,
      city: lead.city,
      stage: lead.status,
      unread,
      sequence: i % 3 === 0 ? SEQUENCES[i % SEQUENCES.length] : null,
      sequenceStep: i % 3 === 0 ? intBetween(1, 4) : 0,
      messages,
    };
  });
}

export const THREADS: WhatsAppThread[] = buildThreads();

export const WHATSAPP_TEMPLATES = [
  {
    id: "tpl_01",
    name: "Premier contact",
    tag: "J+0",
    body: "Bonjour {{prenom}}, ici {{agent}} de {{agence}}. Merci pour votre demande d'estimation concernant votre {{type_bien}} à {{quartier}}. Quel créneau vous conviendrait cette semaine ?",
  },
  {
    id: "tpl_02",
    name: "Relance sans réponse",
    tag: "J+2",
    body: "Bonjour {{prenom}}, je n'ai pas réussi à vous joindre. Souhaitez-vous toujours recevoir l'estimation gratuite de votre bien ? Un simple « oui » suffit.",
  },
  {
    id: "tpl_03",
    name: "Confirmation de rendez-vous",
    tag: "J-1",
    body: "Bonjour {{prenom}}, petit rappel pour notre rendez-vous demain à {{heure}} au {{adresse}}. Merci de préparer le titre de propriété si possible.",
  },
  {
    id: "tpl_04",
    name: "Après estimation",
    tag: "J+1",
    body: "Bonjour {{prenom}}, voici le rapport d'estimation de votre bien : fourchette de {{prix_bas}} à {{prix_haut}} DT. Je reste disponible pour en discuter.",
  },
  {
    id: "tpl_05",
    name: "Réactivation 90 jours",
    tag: "J+90",
    body: "Bonjour {{prenom}}, le marché à {{ville}} a évolué depuis notre échange. Souhaitez-vous une réactualisation gratuite de votre estimation ?",
  },
];

/* ---------------------------------------------------------------- */
/*  Analytics series                                                */
/* ---------------------------------------------------------------- */

export interface DailyPoint {
  date: string;
  label: string;
  leads: number;
  qualified: number;
  appointments: number;
  mandates: number;
  spend: number;
}

function buildDaily(days: number): DailyPoint[] {
  const series: DailyPoint[] = [];
  const monthFmt = new Intl.DateTimeFormat("fr-TN", { day: "2-digit", month: "short" });

  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(now() - i * DAY);
    const weekday = date.getDay();
    // Tunisian lead flow dips Fri–Sat and peaks Sun–Mon.
    const weekFactor = weekday === 5 ? 0.58 : weekday === 6 ? 0.66 : weekday === 0 ? 1.18 : 1;
    // Gentle upward trend so the demo tells a growth story.
    const trend = 1 + ((days - i) / days) * 0.42;

    const leads = Math.max(1, Math.round(between(7, 13) * weekFactor * trend));
    const qualified = Math.round(leads * between(0.42, 0.58));
    const appointments = Math.round(qualified * between(0.5, 0.68));
    const mandates = Math.round(appointments * between(0.26, 0.42));

    series.push({
      date: date.toISOString(),
      label: monthFmt.format(date),
      leads,
      qualified,
      appointments,
      mandates,
      spend: Math.round(leads * between(16, 27)),
    });
  }

  return series;
}

export const DAILY_90 = buildDaily(90);

export const rangeSlice = (days: number) => DAILY_90.slice(-days);

export const SOURCE_BREAKDOWN = [
  { source: "Facebook Ads", key: "facebook", leads: 412, cost: 7840, mandates: 46 },
  { source: "Google Search", key: "google", leads: 238, cost: 6120, mandates: 34 },
  { source: "Instagram", key: "instagram", leads: 196, cost: 3410, mandates: 19 },
  { source: "Recommandation", key: "referral", leads: 121, cost: 0, mandates: 27 },
  { source: "Direct / SEO", key: "direct", leads: 88, cost: 0, mandates: 12 },
  { source: "TikTok", key: "tiktok", leads: 54, cost: 940, mandates: 4 },
];

export const FUNNEL = [
  { stage: "Visiteurs du formulaire", value: 8420, hint: "Sessions uniques" },
  { stage: "Formulaire démarré", value: 3268, hint: "Étape 1 complétée" },
  { stage: "Lead complet", value: 1109, hint: "Coordonnées validées" },
  { stage: "Lead qualifié", value: 604, hint: "Score ≥ 60" },
  { stage: "Rendez-vous tenu", value: 317, hint: "Estimation réalisée" },
  { stage: "Mandat signé", value: 142, hint: "Mandat de vente" },
];

export const CITY_PERFORMANCE = [
  { city: "Tunis", leads: 268, mandates: 39, avgValue: 612_000 },
  { city: "La Marsa", leads: 154, mandates: 26, avgValue: 1_180_000 },
  { city: "Ariana", leads: 189, mandates: 22, avgValue: 428_000 },
  { city: "Sousse", leads: 142, mandates: 18, avgValue: 395_000 },
  { city: "Sfax", leads: 118, mandates: 14, avgValue: 342_000 },
  { city: "Hammamet", leads: 96, mandates: 16, avgValue: 735_000 },
  { city: "Ben Arous", leads: 87, mandates: 9, avgValue: 288_000 },
  { city: "Djerba", leads: 55, mandates: 7, avgValue: 520_000 },
];

export const RESPONSE_TIME_BUCKETS = [
  { bucket: "< 5 min", leads: 386, conversion: 41.2 },
  { bucket: "5–30 min", leads: 294, conversion: 28.6 },
  { bucket: "30 min – 2 h", leads: 201, conversion: 17.4 },
  { bucket: "2–24 h", leads: 158, conversion: 9.1 },
  { bucket: "> 24 h", leads: 70, conversion: 3.2 },
];

export const HOURLY_HEATMAP = (() => {
  const days = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const hours = [8, 10, 12, 14, 16, 18, 20, 22];
  return days.flatMap((day, di) =>
    hours.map((hour, hi) => ({
      day,
      hour: `${hour}h`,
      // Evenings and Sundays convert best for property owners.
      value: Math.round(
        between(4, 20) *
          (hi >= 4 ? 1.5 : 1) *
          (di === 6 ? 1.35 : di === 4 ? 0.6 : 1),
      ),
    })),
  );
})();

/* ---------------------------------------------------------------- */
/*  Admin / platform                                                */
/* ---------------------------------------------------------------- */

export const ACCOUNTS: AgencyAccount[] = [
  { id: "ag_01", name: "Immobilière Carthage", city: "Tunis", plan: "Enterprise", seats: 14, mrr: 2400, leadsThisMonth: 412, status: "actif", joinedAt: daysAgo(430), health: 94 },
  { id: "ag_02", name: "Agence Marsa Prestige", city: "La Marsa", plan: "Growth", seats: 6, mrr: 1200, leadsThisMonth: 218, status: "actif", joinedAt: daysAgo(295), health: 88 },
  { id: "ag_03", name: "Sahel Immo", city: "Sousse", plan: "Growth", seats: 5, mrr: 1200, leadsThisMonth: 176, status: "actif", joinedAt: daysAgo(241), health: 71 },
  { id: "ag_04", name: "Sfax Property Group", city: "Sfax", plan: "Starter", seats: 3, mrr: 590, leadsThisMonth: 94, status: "actif", joinedAt: daysAgo(188), health: 64 },
  { id: "ag_05", name: "Hammamet Estates", city: "Hammamet", plan: "Growth", seats: 4, mrr: 1200, leadsThisMonth: 131, status: "actif", joinedAt: daysAgo(150), health: 82 },
  { id: "ag_06", name: "Ennasr Habitat", city: "Ariana", plan: "Starter", seats: 2, mrr: 590, leadsThisMonth: 47, status: "essai", joinedAt: daysAgo(11), health: 58 },
  { id: "ag_07", name: "Djerba Villas & Co", city: "Djerba", plan: "Starter", seats: 2, mrr: 590, leadsThisMonth: 33, status: "suspendu", joinedAt: daysAgo(320), health: 22 },
  { id: "ag_08", name: "Bizerte Nord Immo", city: "Bizerte", plan: "Growth", seats: 5, mrr: 1200, leadsThisMonth: 108, status: "actif", joinedAt: daysAgo(96), health: 79 },
];

export const AUDIT_LOG: AuditEntry[] = [
  { id: "a1", actor: "amine@demo-agence.tn", action: "a modifié les règles d'attribution", target: "Routage · Grand Tunis", at: daysAgo(0, 2), severity: "info" },
  { id: "a2", actor: "système", action: "a suspendu le compte pour impayé", target: "Djerba Villas & Co", at: daysAgo(0, 6), severity: "critique" },
  { id: "a3", actor: "sarra@demo-agence.tn", action: "a exporté 412 leads en CSV", target: "Export · Août 2026", at: daysAgo(1, 3), severity: "attention" },
  { id: "a4", actor: "système", action: "a reconnecté l'API WhatsApp Business", target: "Intégration · Meta", at: daysAgo(1, 9), severity: "info" },
  { id: "a5", actor: "amine@demo-agence.tn", action: "a invité un utilisateur", target: "hichem@demo-agence.tn", at: daysAgo(2, 4), severity: "info" },
  { id: "a6", actor: "système", action: "a détecté 3 tentatives de connexion échouées", target: "ines@demo-agence.tn", at: daysAgo(3, 1), severity: "attention" },
  { id: "a7", actor: "nizar@demo-agence.tn", action: "a désactivé son compte", target: "Utilisateur · Analyste", at: daysAgo(5, 7), severity: "info" },
];

export const PLATFORM_MRR = (() => {
  const monthFmt = new Intl.DateTimeFormat("fr-TN", { month: "short" });
  return Array.from({ length: 12 }, (_, i) => {
    const date = new Date(now());
    date.setMonth(date.getMonth() - (11 - i));
    return {
      label: monthFmt.format(date),
      mrr: Math.round(2800 * Math.pow(1.107, i) + between(-180, 180)),
      accounts: Math.round(4 + i * 1.6 + between(-1, 1)),
    };
  });
})();

/* ---------------------------------------------------------------- */
/*  Derived KPI helpers                                             */
/* ---------------------------------------------------------------- */

export function summarise(points: DailyPoint[]) {
  const sum = (key: keyof Pick<DailyPoint, "leads" | "qualified" | "appointments" | "mandates" | "spend">) =>
    points.reduce((acc, p) => acc + p[key], 0);

  const leads = sum("leads");
  const mandates = sum("mandates");
  const spend = sum("spend");

  return {
    leads,
    qualified: sum("qualified"),
    appointments: sum("appointments"),
    mandates,
    spend,
    costPerLead: leads ? spend / leads : 0,
    costPerMandate: mandates ? spend / mandates : 0,
    conversion: leads ? (mandates / leads) * 100 : 0,
  };
}

/** Percentage change vs the immediately preceding window of equal length. */
export function periodDelta(days: number, key: keyof DailyPoint) {
  const current = DAILY_90.slice(-days);
  const previous = DAILY_90.slice(-days * 2, -days);
  const total = (arr: DailyPoint[]) =>
    arr.reduce((acc, p) => acc + (typeof p[key] === "number" ? (p[key] as number) : 0), 0);

  const prev = total(previous);
  if (!prev) return 0;
  return ((total(current) - prev) / prev) * 100;
}

export const STATUS_META: Record<
  LeadStatus,
  { label: string; badge: "default" | "neutral" | "success" | "warning" | "destructive" | "outline"; dot: string }
> = {
  nouveau: { label: "Nouveau", badge: "default", dot: "bg-chart-1" },
  contacte: { label: "Contacté", badge: "outline", dot: "bg-chart-2" },
  qualifie: { label: "Qualifié", badge: "warning", dot: "bg-chart-4" },
  rdv: { label: "Rendez-vous", badge: "default", dot: "bg-chart-6" },
  mandat: { label: "Mandat signé", badge: "success", dot: "bg-chart-3" },
  perdu: { label: "Perdu", badge: "neutral", dot: "bg-muted-foreground" },
};

export const SOURCE_META: Record<LeadSource, { label: string }> = {
  facebook: { label: "Facebook" },
  instagram: { label: "Instagram" },
  google: { label: "Google" },
  referral: { label: "Recommandation" },
  direct: { label: "Direct" },
  tiktok: { label: "TikTok" },
};

export const PROPERTY_META: Record<PropertyType, { label: string }> = {
  appartement: { label: "Appartement" },
  villa: { label: "Villa" },
  terrain: { label: "Terrain" },
  local: { label: "Local commercial" },
  duplex: { label: "Duplex" },
};

export const TIMELINE_META: Record<SellTimeline, { label: string }> = {
  immediat: { label: "Dès que possible" },
  "3mois": { label: "Sous 3 mois" },
  "6mois": { label: "Sous 6 mois" },
  exploration: { label: "Je me renseigne" },
};

export const APPOINTMENT_META: Record<AppointmentType, { label: string; tone: string }> = {
  estimation: { label: "Estimation", tone: "bg-chart-1" },
  visite: { label: "Visite", tone: "bg-chart-2" },
  signature: { label: "Signature", tone: "bg-chart-3" },
  appel: { label: "Appel", tone: "bg-chart-4" },
};
