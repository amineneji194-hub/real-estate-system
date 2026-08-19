"use server";

import { revalidatePath } from "next/cache";

import { fermerSession, ouvrirSession } from "./auth";

export type EtatConnexion = { erreur?: string };

export async function actionConnexion(
  _etat: EtatConnexion,
  donnees: FormData,
): Promise<EtatConnexion> {
  const email = String(donnees.get("email") ?? "");
  const motDePasse = String(donnees.get("motDePasse") ?? "");

  if (!email || !motDePasse) {
    return { erreur: "Renseignez votre email et votre mot de passe." };
  }

  const ouverte = await ouvrirSession(email, motDePasse);
  if (!ouverte) return { erreur: "Email ou mot de passe incorrect." };

  revalidatePath("/admin");
  return {};
}

export async function actionDeconnexion(): Promise<void> {
  await fermerSession();
  revalidatePath("/admin");
}
