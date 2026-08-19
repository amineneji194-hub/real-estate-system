import "server-only";

import crypto from "node:crypto";
import { cookies } from "next/headers";

/**
 * Accès à l'espace salon.
 *
 * Un seul compte, celui du studio. Identifiants et secret de signature
 * viennent de l'environnement ; les valeurs par défaut ne servent qu'au
 * développement local et doivent être remplacées avant toute mise en ligne
 * (voir le README).
 */

const COOKIE = "glow_session";
/** Huit heures : une journée de salon. */
const DUREE_SESSION_S = 60 * 60 * 8;

const IDENTIFIANTS_PAR_DEFAUT = {
  email: "safa.lazrag@glowandco.tn",
  motDePasse: "GlowAndCo2026",
};

function secret(): string {
  return process.env.ADMIN_SECRET ?? "glow-co-secret-de-developpement";
}

export function emailAdmin(): string {
  return process.env.ADMIN_EMAIL ?? IDENTIFIANTS_PAR_DEFAUT.email;
}

function motDePasseAdmin(): string {
  return process.env.ADMIN_PASSWORD ?? IDENTIFIANTS_PAR_DEFAUT.motDePasse;
}

/** Vrai si le studio tourne encore sur les identifiants d'exemple. */
export function identifiantsParDefaut(): boolean {
  return (
    process.env.ADMIN_EMAIL === undefined || process.env.ADMIN_PASSWORD === undefined
  );
}

function signer(charge: string): string {
  return crypto.createHmac("sha256", secret()).update(charge).digest("hex");
}

function comparer(a: string, b: string): boolean {
  const ta = Buffer.from(a);
  const tb = Buffer.from(b);
  if (ta.length !== tb.length) return false;
  return crypto.timingSafeEqual(ta, tb);
}

export async function ouvrirSession(
  email: string,
  motDePasse: string,
): Promise<boolean> {
  const emailOk = comparer(
    email.trim().toLocaleLowerCase("fr"),
    emailAdmin().toLocaleLowerCase("fr"),
  );
  const motDePasseOk = comparer(motDePasse, motDePasseAdmin());
  // Les deux comparaisons sont toujours évaluées : pas d'indice de timing
  // sur la validité de l'email seul.
  if (!emailOk || !motDePasseOk) return false;

  const expiration = Date.now() + DUREE_SESSION_S * 1000;
  const charge = String(expiration);

  const magasin = await cookies();
  magasin.set(COOKIE, `${charge}.${signer(charge)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DUREE_SESSION_S,
  });

  return true;
}

export async function fermerSession(): Promise<void> {
  const magasin = await cookies();
  magasin.delete(COOKIE);
}

export async function estAdministratrice(): Promise<boolean> {
  const valeur = (await cookies()).get(COOKIE)?.value;
  if (!valeur) return false;

  const [charge, signature] = valeur.split(".");
  if (!charge || !signature) return false;
  if (!comparer(signature, signer(charge))) return false;

  const expiration = Number(charge);
  return Number.isFinite(expiration) && expiration > Date.now();
}
