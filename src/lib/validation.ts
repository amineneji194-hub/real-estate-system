/** Nettoyage et contrôle des coordonnées saisies par la cliente. */

/**
 * Normalise un numéro tunisien vers « 29 340 101 ».
 * Accepte +216, 00216, les espaces, points et tirets. Renvoie `null` si le
 * numéro n'a pas les 8 chiffres attendus ou ne commence pas par 2, 4, 5 ou 9.
 */
export function normaliserTelephone(brut: string): string | null {
  let chiffres = brut.replace(/[^\d+]/g, "");
  chiffres = chiffres.replace(/^\+?216/, "").replace(/^00216/, "");
  chiffres = chiffres.replace(/\D/g, "");

  if (chiffres.length !== 8) return null;
  if (!/^[2459]/.test(chiffres)) return null;

  return `${chiffres.slice(0, 2)} ${chiffres.slice(2, 5)} ${chiffres.slice(5)}`;
}

/** Met en forme un prénom ou un nom : espaces réduits, initiales en capitale. */
export function nettoyerNom(brut: string): string | null {
  const propre = brut.trim().replace(/\s+/g, " ");
  if (propre.length < 2 || propre.length > 40) return null;
  if (!/^[\p{L}][\p{L}\s'’-]*$/u.test(propre)) return null;

  return propre
    .split(" ")
    .map((mot) =>
      mot
        .split("-")
        .map((part) => part.charAt(0).toLocaleUpperCase("fr") + part.slice(1))
        .join("-"),
    )
    .join(" ");
}
