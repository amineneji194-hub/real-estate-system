"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Ornement } from "@/components/visuels";
import { actionDisponibilites, actionReserver } from "@/lib/actions";
import {
  getService,
  praticiennesPour,
  servicesParCategorie,
  type Praticienne,
} from "@/lib/catalogue";
import { SALON, lienWhatsApp } from "@/lib/salon";
import type { JourDisponible, ReservationConfirmee } from "@/lib/types";
import {
  dateCourte,
  dateLongue,
  dureeLisible,
  estAujourdhui,
  numeroDuJour,
  prixLisible,
  versMinutes,
} from "@/lib/time";

const ETAPES = [
  { numero: "01", titre: "Prestation" },
  { numero: "02", titre: "Praticienne" },
  { numero: "03", titre: "Créneau" },
  { numero: "04", titre: "Coordonnées" },
] as const;

/** Valeur du bouton « Peu importe » : aucune praticienne imposée. */
const PEU_IMPORTE = "peu-importe";

function FilAriane({ etape }: { etape: number }) {
  return (
    <ol className="filet-or grid grid-cols-4 gap-px pt-5" aria-label="Étapes de la réservation">
      {ETAPES.map((e, i) => {
        const numero = i + 1;
        const active = numero === etape;
        const faite = numero < etape;
        return (
          <li key={e.numero} className="min-w-0">
            <span
              className={`block border-t-2 pt-3 transition-colors ${
                active ? "border-ink" : faite ? "border-sage" : "border-transparent"
              }`}
            >
              <span
                className={`label block ${active ? "text-ink" : "text-ink/35"}`}
                aria-current={active ? "step" : undefined}
              >
                <span aria-hidden="true">{e.numero}</span>
                <span className="ml-2 hidden sm:inline">{e.titre}</span>
                <span className="sr-only">{e.titre}</span>
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function TitreEtape({ children, sous }: { children: React.ReactNode; sous?: string }) {
  return (
    <div className="mt-12 md:mt-16">
      <h1 className="titre-section max-w-2xl">{children}</h1>
      {sous && <p className="mt-5 max-w-xl text-[15px] text-ink/65">{sous}</p>}
    </div>
  );
}

function BoutonRetour({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="lien text-[13px] tracking-wide">
      ← Retour
    </button>
  );
}

export function Tunnel({ prestationInitiale }: { prestationInitiale?: string }) {
  const depart = prestationInitiale && getService(prestationInitiale) ? 2 : 1;

  const [etape, setEtape] = useState(depart);
  const [serviceId, setServiceId] = useState<string | null>(
    prestationInitiale && getService(prestationInitiale) ? prestationInitiale : null,
  );
  const [praticienneId, setPraticienneId] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [heure, setHeure] = useState<string | null>(null);

  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");

  const [jours, setJours] = useState<JourDisponible[] | null>(null);
  const [jourAffiche, setJourAffiche] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [confirmee, setConfirmee] = useState<ReservationConfirmee | null>(null);

  const haut = useRef<HTMLDivElement>(null);

  const service = serviceId ? getService(serviceId) : undefined;
  const equipe: Praticienne[] = serviceId ? praticiennesPour(serviceId) : [];
  const categories = useMemo(() => servicesParCategorie(), []);

  useEffect(() => {
    haut.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [etape, confirmee]);

  // Les disponibilités dépendent de la prestation et de la praticienne :
  // on les recharge dès que l'un des deux change.
  const chargerJours = useCallback(async () => {
    if (!serviceId) return;
    setChargement(true);
    setErreur(null);
    try {
      const resultat = await actionDisponibilites(serviceId, praticienneId);
      setJours(resultat);
      const premier = resultat.find((j) => j.creneaux.length > 0);
      setJourAffiche(premier?.date ?? resultat[0]?.date ?? null);
    } catch {
      setErreur("Impossible de charger les disponibilités. Réessayez.");
    } finally {
      setChargement(false);
    }
  }, [serviceId, praticienneId]);

  useEffect(() => {
    if (etape === 3) void chargerJours();
  }, [etape, chargerJours]);

  function choisirService(id: string) {
    setServiceId(id);
    setPraticienneId(null);
    setDate(null);
    setHeure(null);
    setJours(null);
    setEtape(2);
  }

  function choisirPraticienne(id: string | null) {
    setPraticienneId(id);
    setDate(null);
    setHeure(null);
    setJours(null);
    setEtape(3);
  }

  function choisirCreneau(jour: string, h: string) {
    setDate(jour);
    setHeure(h);
    setEtape(4);
  }

  async function envoyer(evenement: React.FormEvent) {
    evenement.preventDefault();
    if (!serviceId || !date || !heure) return;

    setEnvoi(true);
    setErreur(null);

    const retour = await actionReserver({
      serviceId,
      praticienneId,
      date,
      heure,
      prenom,
      nom,
      telephone,
    });

    setEnvoi(false);

    if (!retour.ok) {
      setErreur(retour.erreur);
      // Le créneau a pu être pris entre-temps : on renvoie au choix de l'heure.
      if (retour.erreur.includes("créneau")) {
        setEtape(3);
        void chargerJours();
      }
      return;
    }

    setConfirmee(retour.reservation);
  }

  const jourCourant = jours?.find((j) => j.date === jourAffiche) ?? null;
  const matin = jourCourant?.creneaux.filter((c) => versMinutes(c.heure) < 13 * 60) ?? [];
  const apresMidi = jourCourant?.creneaux.filter((c) => versMinutes(c.heure) >= 13 * 60) ?? [];
  const aucuneDispo =
    jours !== null && !chargement && jours.every((j) => j.creneaux.length === 0);

  /* ------------------------------------------------------------------ */
  /*  Confirmation                                                       */
  /* ------------------------------------------------------------------ */

  if (confirmee) {
    const message =
      `Bonjour ${SALON.nom}, je confirme mon rendez-vous : ` +
      `${confirmee.serviceNom} avec ${confirmee.praticienneNom}, ` +
      `${dateLongue(confirmee.date)} à ${confirmee.heure}. ` +
      `${confirmee.nomComplet} — ${confirmee.telephone}.`;

    return (
      <div ref={haut} className="contenu-etroit scroll-mt-24 pt-10 pb-24 md:pt-16">
        <p className="label text-sage">Rendez-vous enregistré</p>

        <h1 className="titre-section mt-6">
          À très vite,
          <br />
          {confirmee.nomComplet.split(" ")[0]}.
        </h1>

        <p className="mt-7 max-w-lg text-[15px] leading-[1.85] text-ink/70">
          Votre créneau est bloqué dans l'agenda du studio. Confirmez-le sur WhatsApp
          pour que nous vous répondions directement — et que vous gardiez la trace du
          rendez-vous sur votre téléphone.
        </p>

        <dl className="filet-or mt-12 pt-6">
          {[
            ["Prestation", confirmee.serviceNom],
            ["Avec", confirmee.praticienneNom],
            ["Date", dateLongue(confirmee.date)],
            ["Heure", `${confirmee.heure} · ${dureeLisible(confirmee.duree)}`],
            ["Prix", prixLisible(confirmee.prix)],
            ["Téléphone", confirmee.telephone],
          ].map(([cle, valeur]) => (
            <div key={cle} className="filet flex items-baseline justify-between gap-6 py-3.5">
              <dt className="text-[13px] tracking-wide text-ink/55">{cle}</dt>
              <dd className="text-right text-[15px]">{valeur}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 flex flex-col gap-5 sm:flex-row sm:items-center">
          <a
            href={lienWhatsApp(message)}
            target="_blank"
            rel="noreferrer"
            className="bouton"
          >
            Confirmer sur WhatsApp
          </a>
          <Link href="/" className="lien text-[13px] tracking-wide">
            Retour à l'accueil
          </Link>
        </div>

        <p className="mt-14 text-[13px] text-ink/50">
          Un empêchement ? Appelez-nous au{" "}
          <a href={`tel:+${SALON.telephoneInternational}`} className="lien">
            {SALON.telephone}
          </a>
          , {SALON.horaires.toLowerCase()}.
        </p>
      </div>
    );
  }

  /* ------------------------------------------------------------------ */
  /*  Tunnel                                                             */
  /* ------------------------------------------------------------------ */

  return (
    <div ref={haut} className="contenu scroll-mt-24 pt-10 pb-28 md:pt-14">
      <FilAriane etape={etape} />

      {erreur && (
        <p
          role="alert"
          className="mt-8 border-l-2 border-ink py-2 pl-4 text-[15px] text-ink"
        >
          {erreur}
        </p>
      )}

      {/* --- 01 Prestation --------------------------------------------- */}
      {etape === 1 && (
        <section aria-labelledby="titre-etape">
          <TitreEtape sous="Chaque prestation est réservée en exclusivité : la durée annoncée est la durée réelle passée avec vous.">
            <span id="titre-etape">Quelle prestation&nbsp;?</span>
          </TitreEtape>

          <div className="mt-14 max-w-3xl">
            {categories.map((groupe, index) => (
              <div key={groupe.categorie} className="mt-12 first:mt-0">
                <div className="filet-or flex items-baseline gap-4 pt-4">
                  <span className="label text-ink/45">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h2 className="label text-ink">{groupe.categorie}</h2>
                </div>

                <ul>
                  {groupe.services.map((s) => (
                    <li key={s.id} className="filet">
                      <button
                        type="button"
                        onClick={() => choisirService(s.id)}
                        className="group flex w-full flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-5 text-left"
                      >
                        <span className="flex min-w-0 flex-col">
                          <span className="font-serif text-lg md:text-xl">
                            <span className="lien">{s.nom}</span>
                          </span>
                          {s.note && (
                            <span className="mt-0.5 text-[13px] text-ink/55">{s.note}</span>
                          )}
                        </span>
                        <span className="flex shrink-0 items-baseline gap-6 tabular-nums md:gap-10">
                          <span className="text-[13px] tracking-wide text-ink/55">
                            {dureeLisible(s.duree)}
                          </span>
                          <span className="min-w-[4.5rem] text-right font-serif text-lg md:text-xl">
                            {prixLisible(s.prix)}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* --- 02 Praticienne -------------------------------------------- */}
      {etape === 2 && service && (
        <section aria-labelledby="titre-etape">
          <TitreEtape sous={`${service.nom} · ${dureeLisible(service.duree)} · ${prixLisible(service.prix)}`}>
            <span id="titre-etape">Avec qui&nbsp;?</span>
          </TitreEtape>

          <div className="mt-12 grid max-w-3xl gap-3">
            <button
              type="button"
              onClick={() => choisirPraticienne(null)}
              data-actif={praticienneId === null}
              aria-pressed={praticienneId === null}
              className="choix"
            >
              <span className="font-serif text-xl">Peu importe</span>
              <span className="mt-1 block text-[13px] text-ink/60">
                Le studio vous attribue la praticienne disponible — c'est le choix qui
                ouvre le plus de créneaux.
              </span>
            </button>

            {equipe.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => choisirPraticienne(p.id)}
                data-actif={praticienneId === p.id}
                aria-pressed={praticienneId === p.id}
                className="choix"
              >
                <span className="font-serif text-xl">{p.nom}</span>
                <span className="mt-1 block text-[13px] text-ink/60">{p.role}</span>
              </button>
            ))}
          </div>

          <div className="mt-12">
            <BoutonRetour onClick={() => setEtape(1)} />
          </div>
        </section>
      )}

      {/* --- 03 Créneau ------------------------------------------------- */}
      {etape === 3 && service && (
        <section aria-labelledby="titre-etape">
          <TitreEtape
            sous={`${service.nom} · ${dureeLisible(service.duree)} · ${
              praticienneId
                ? equipe.find((p) => p.id === praticienneId)?.nom
                : "peu importe la praticienne"
            }`}
          >
            <span id="titre-etape">Quel créneau&nbsp;?</span>
          </TitreEtape>

          {chargement && (
            <p className="mt-14 text-[15px] text-ink/55">Chargement de l'agenda…</p>
          )}

          {aucuneDispo && (
            <div className="mt-14 max-w-xl">
              <p className="exergue">
                Plus aucun créneau sur les 14 prochains jours pour cette prestation.
              </p>
              <p className="mt-5 text-[15px] text-ink/65">
                Appelez le studio au{" "}
                <a href={`tel:+${SALON.telephoneInternational}`} className="lien">
                  {SALON.telephone}
                </a>{" "}
                : nous trouverons une solution.
              </p>
            </div>
          )}

          {jours && !chargement && !aucuneDispo && (
            <>
              <div className="mt-12 -mx-6 overflow-x-auto px-6 md:mx-0 md:px-0">
                <div
                  className="flex min-w-max gap-2 pb-2"
                  role="group"
                  aria-label="Choisir un jour"
                >
                  {jours.map((jour) => {
                    const vide = jour.creneaux.length === 0;
                    const actif = jour.date === jourAffiche;
                    return (
                      <button
                        key={jour.date}
                        type="button"
                        disabled={vide}
                        onClick={() => setJourAffiche(jour.date)}
                        aria-pressed={actif}
                        className={`w-[4.75rem] shrink-0 border px-1.5 py-3 text-center transition-colors ${
                          actif
                            ? "border-ink bg-ink text-cream"
                            : vide
                              ? "border-[color:var(--filet)] text-ink/25"
                              : "border-[color:var(--filet)] hover:border-ink"
                        }`}
                      >
                        <span className="label block text-[10px]">
                          {estAujourdhui(jour.date)
                            ? "Auj."
                            : dateCourte(jour.date).split(" ")[0]}
                        </span>
                        <span className="mt-1.5 block font-serif text-2xl tabular-nums">
                          {numeroDuJour(jour.date)}
                        </span>
                        <span className="mt-0.5 block text-[10px] tracking-wide opacity-70">
                          {vide ? "complet" : `${jour.creneaux.length} libre${jour.creneaux.length > 1 ? "s" : ""}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {jourCourant && (
                <div className="mt-12 max-w-3xl">
                  <p className="label text-ink/45">{dateLongue(jourCourant.date)}</p>

                  {[
                    { titre: "Matin", liste: matin },
                    { titre: "Après-midi", liste: apresMidi },
                  ]
                    .filter((groupe) => groupe.liste.length > 0)
                    .map((groupe) => (
                      <div key={groupe.titre} className="filet mt-8 pt-6">
                        <p className="label text-ink/45">{groupe.titre}</p>
                        <div className="mt-5 flex flex-wrap gap-2.5">
                          {groupe.liste.map((creneau) => (
                            <button
                              key={creneau.heure}
                              type="button"
                              onClick={() => choisirCreneau(jourCourant.date, creneau.heure)}
                              className="border border-[color:var(--filet-fort)] px-5 py-3 text-[15px] tabular-nums transition-colors hover:border-ink hover:bg-ink hover:text-cream"
                            >
                              {creneau.heure}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}

                  {jourCourant.creneaux.length === 0 && (
                    <p className="mt-8 text-[15px] text-ink/55">
                      Journée complète. Choisissez un autre jour.
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          <div className="mt-14">
            <BoutonRetour onClick={() => setEtape(2)} />
          </div>
        </section>
      )}

      {/* --- 04 Coordonnées --------------------------------------------- */}
      {etape === 4 && service && date && heure && (
        <section aria-labelledby="titre-etape">
          <TitreEtape sous="Nous n'utilisons votre numéro que pour ce rendez-vous.">
            <span id="titre-etape">Vos coordonnées</span>
          </TitreEtape>

          <div className="mt-12 grid gap-14 md:grid-cols-[1.1fr_1fr] md:gap-20">
            <form onSubmit={envoyer} className="max-w-md">
              <div className="grid gap-8">
                <label className="block">
                  <span className="label text-ink/45">Prénom</span>
                  <input
                    className="champ mt-2"
                    value={prenom}
                    onChange={(e) => setPrenom(e.target.value)}
                    autoComplete="given-name"
                    required
                    maxLength={40}
                  />
                </label>

                <label className="block">
                  <span className="label text-ink/45">Nom</span>
                  <input
                    className="champ mt-2"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    autoComplete="family-name"
                    required
                    maxLength={40}
                  />
                </label>

                <label className="block">
                  <span className="label text-ink/45">Téléphone</span>
                  <input
                    className="champ mt-2 tabular-nums"
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="29 340 101"
                    required
                  />
                </label>
              </div>

              <button type="submit" className="bouton mt-12 w-full sm:w-auto" disabled={envoi}>
                {envoi ? "Enregistrement…" : "Confirmer le rendez-vous"}
              </button>

              <div className="mt-8">
                <BoutonRetour onClick={() => setEtape(3)} />
              </div>
            </form>

            <aside className="filet-or pt-6 md:pt-0 md:pl-10 md:border-t-0 md:border-l md:border-l-[color:var(--filet)]">
              <p className="label text-gold">Votre rendez-vous</p>
              <dl className="mt-6">
                {[
                  ["Prestation", service.nom],
                  [
                    "Avec",
                    praticienneId
                      ? (equipe.find((p) => p.id === praticienneId)?.nom ?? "—")
                      : "Peu importe",
                  ],
                  ["Date", dateLongue(date)],
                  ["Heure", `${heure} · ${dureeLisible(service.duree)}`],
                  ["Prix", prixLisible(service.prix)],
                ].map(([cle, valeur]) => (
                  <div key={cle} className="filet flex items-baseline justify-between gap-6 py-3">
                    <dt className="text-[13px] tracking-wide text-ink/55">{cle}</dt>
                    <dd className="text-right text-[15px]">{valeur}</dd>
                  </div>
                ))}
              </dl>
              <Ornement className="mt-10 h-14 w-3" />
            </aside>
          </div>
        </section>
      )}

      <p className="sr-only" aria-live="polite">
        Étape {etape} sur 4 : {ETAPES[etape - 1]?.titre}
      </p>
    </div>
  );
}
