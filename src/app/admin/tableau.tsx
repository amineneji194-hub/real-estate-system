"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  PRATICIENNES,
  SERVICES,
  getService,
  praticiennesPour,
  servicesParCategorie,
} from "@/lib/catalogue";
import {
  actionAnnuler,
  actionDisponibilites,
  actionReserverAuSalon,
  actionSemaine,
} from "@/lib/actions";
import { actionDeconnexion } from "@/lib/auth-actions";
import type { IndicateursVue, RdvVue, SemaineVue } from "@/lib/types";
import {
  ajouterJours,
  dateCourte,
  dateLongue,
  dureeLisible,
  estAujourdhui,
  moisEtAnnee,
  nomDuJour,
  numeroDuJour,
  prixLisible,
} from "@/lib/time";

/* ------------------------------------------------------------------ */
/*  Indicateurs                                                        */
/* ------------------------------------------------------------------ */

function Indicateurs({ valeurs }: { valeurs: IndicateursVue }) {
  const cases = [
    { label: "RDV aujourd'hui", valeur: String(valeurs.rdvAujourdhui) },
    { label: "RDV cette semaine", valeur: String(valeurs.rdvSemaine) },
    { label: "CA prévu du jour", valeur: prixLisible(valeurs.caPrevuJour) },
    { label: "Nouvelles clientes ce mois", valeur: String(valeurs.nouvellesClientesMois) },
  ];

  return (
    <dl className="filet-or grid grid-cols-2 pt-6 md:grid-cols-4">
      {cases.map((c, i) => (
        <div
          key={c.label}
          className={[
            "py-4 md:px-8 md:py-0 md:first:pl-0",
            // Filets verticaux entre colonnes, horizontaux entre les deux
            // rangées du mobile.
            i % 2 === 1 ? "border-l border-[color:var(--filet)] pl-5 md:pl-8" : "",
            i > 1 ? "mt-4 border-t border-[color:var(--filet)] pt-5 md:mt-0 md:border-t-0 md:pt-0" : "",
            i > 0 ? "md:border-l md:border-[color:var(--filet)]" : "",
          ].join(" ")}
        >
          <dt className="label flex min-h-12 items-end text-ink/45 md:min-h-10">{c.label}</dt>
          <dd className="mt-2 font-serif text-3xl tabular-nums md:text-4xl">{c.valeur}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------------ */
/*  Vue Aujourd'hui                                                    */
/* ------------------------------------------------------------------ */

function LigneRendezVous({
  rdv,
  surAnnulation,
  enCours,
}: {
  rdv: RdvVue;
  surAnnulation: (id: number) => void;
  enCours: boolean;
}) {
  const [confirme, setConfirme] = useState(false);
  const annule = rdv.statut === "annule";

  return (
    <li className={`filet py-5 ${annule ? "text-ink/35" : ""}`}>
      <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2 md:flex md:gap-x-8">
        <span
          className={`shrink-0 font-serif text-2xl tabular-nums md:w-24 ${
            annule ? "line-through" : ""
          }`}
        >
          {rdv.heure}
        </span>

        <span className="min-w-0 md:grow">
          <span className="block text-[15px]">
            {rdv.nom}
            {annule && <span className="label ml-3 text-ink/40">annulé</span>}
            {!annule && rdv.origine === "salon" && (
              <span className="label ml-3 text-ink/35">au salon</span>
            )}
          </span>
          <span className="mt-0.5 block text-[13px] text-ink/55">
            {rdv.serviceNom} · {rdv.praticienneNom} · jusqu'à {rdv.fin}
          </span>
        </span>

        {/* `md:contents` dissout ce bloc au-delà du mobile : les trois
            éléments rejoignent alors la ligne principale. */}
        <span className="col-span-2 flex items-baseline justify-between gap-5 md:contents">
        <a
          href={`tel:+216${rdv.telephone.replace(/\s/g, "")}`}
          className="lien shrink-0 text-[13px] tabular-nums text-ink/60"
        >
          {rdv.telephone}
        </a>

        <span className="shrink-0 font-serif text-xl tabular-nums md:w-20 md:text-right">
          {prixLisible(rdv.prix)}
        </span>

        <span className="shrink-0 text-right md:w-40">
          {annule ? (
            <span className="text-[13px] text-ink/35">—</span>
          ) : confirme ? (
            <span className="inline-flex items-center gap-3 text-[13px]">
              <button
                type="button"
                onClick={() => surAnnulation(rdv.id)}
                disabled={enCours}
                className="lien lien-actif"
              >
                Confirmer
              </button>
              <button type="button" onClick={() => setConfirme(false)} className="lien text-ink/50">
                Non
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirme(true)}
              className="lien text-[13px] text-ink/60"
            >
              Annuler
            </button>
          )}
        </span>
        </span>
      </div>
    </li>
  );
}

function VueJour({
  date,
  rdvs,
  surAnnulation,
  enCours,
}: {
  date: string;
  rdvs: RdvVue[];
  surAnnulation: (id: number) => void;
  enCours: boolean;
}) {
  const confirmes = rdvs.filter((r) => r.statut === "confirme");

  return (
    <section aria-label="Rendez-vous du jour">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="titre-section text-[1.75rem] md:text-[2.25rem]">
          {dateLongue(date)}
        </h2>
        <p className="text-[13px] tracking-wide text-ink/55">
          {confirmes.length} rendez-vous confirmé{confirmes.length > 1 ? "s" : ""}
          {rdvs.length > confirmes.length &&
            ` · ${rdvs.length - confirmes.length} annulé${rdvs.length - confirmes.length > 1 ? "s" : ""}`}
        </p>
      </div>

      {rdvs.length === 0 ? (
        <p className="filet mt-8 pt-8 text-[15px] text-ink/55">
          Aucun rendez-vous aujourd'hui. L'agenda est libre de 10 h à 19 h.
        </p>
      ) : (
        <ul className="mt-8 overflow-x-auto">
          {rdvs.map((rdv) => (
            <LigneRendezVous
              key={rdv.id}
              rdv={rdv}
              surAnnulation={surAnnulation}
              enCours={enCours}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Vue Semaine — une colonne par praticienne                          */
/* ------------------------------------------------------------------ */

function VueSemaine({
  semaine,
  surNavigation,
  chargement,
}: {
  semaine: SemaineVue;
  surNavigation: (lundi: string) => void;
  chargement: boolean;
}) {
  const dimanche = ajouterJours(semaine.lundi, 6);

  return (
    <section aria-label="Agenda de la semaine">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="titre-section text-[1.75rem] md:text-[2.25rem]">
          {dateCourte(semaine.lundi)} — {dateCourte(dimanche)}
          <span className="ml-3 text-[15px] tracking-wide text-ink/45">
            {moisEtAnnee(semaine.lundi)}
          </span>
        </h2>

        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => surNavigation(ajouterJours(semaine.lundi, -7))}
            className="lien text-[13px] tracking-wide"
          >
            ← Semaine précédente
          </button>
          <button
            type="button"
            onClick={() => surNavigation(ajouterJours(semaine.lundi, 7))}
            className="lien text-[13px] tracking-wide"
          >
            Semaine suivante →
          </button>
        </div>
      </div>

      <div className={`mt-10 overflow-x-auto ${chargement ? "opacity-40" : ""}`}>
        <div className="min-w-[52rem]">
          <div
            className="filet-or grid pt-4"
            style={{ gridTemplateColumns: `9rem repeat(${PRATICIENNES.length}, 1fr)` }}
          >
            <span className="label text-ink/45">Jour</span>
            {PRATICIENNES.map((p) => (
              <span key={p.id} className="label pl-5 text-ink">
                {p.nom}
              </span>
            ))}
          </div>

          {semaine.jours.map((jour) => (
            <div
              key={jour.date}
              className="filet grid"
              style={{ gridTemplateColumns: `9rem repeat(${PRATICIENNES.length}, 1fr)` }}
            >
              <div className="py-5 pr-5">
                <span
                  className={`label block ${
                    estAujourdhui(jour.date) ? "text-gold" : "text-ink/45"
                  }`}
                >
                  {nomDuJour(jour.date)}
                </span>
                <span className="mt-1 block font-serif text-2xl tabular-nums">
                  {numeroDuJour(jour.date)}
                </span>
              </div>

              {PRATICIENNES.map((p) => {
                const liste = (jour.parPraticienne[p.id] ?? []).filter(
                  (r) => r.statut === "confirme",
                );
                return (
                  <div
                    key={p.id}
                    className="border-l border-[color:var(--filet)] py-5 pl-5"
                  >
                    {liste.length === 0 ? (
                      <span className="text-[13px] text-ink/25">—</span>
                    ) : (
                      <ul className="space-y-3">
                        {liste.map((rdv) => (
                          <li key={rdv.id} className="text-[13px] leading-snug">
                            <span className="tabular-nums">{rdv.heure}</span>{" "}
                            <span className="text-ink/55">· {rdv.fin}</span>
                            <span className="mt-0.5 block">{rdv.nom}</span>
                            <span className="block text-ink/55">{rdv.serviceNom}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Création d'un rendez-vous                                          */
/* ------------------------------------------------------------------ */

function ModaleCreation({ surSucces }: { surSucces: () => void }) {
  const [ouverte, setOuverte] = useState(false);
  const [serviceId, setServiceId] = useState(SERVICES[0].id);
  const [praticienneId, setPraticienneId] = useState<string>("");
  const [date, setDate] = useState("");
  const [heure, setHeure] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");

  const [jours, setJours] = useState<{ date: string; heures: string[] }[]>([]);
  const [chargement, setChargement] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  const equipe = useMemo(() => praticiennesPour(serviceId), [serviceId]);
  const categories = useMemo(() => servicesParCategorie(), []);
  const service = getService(serviceId);

  // La praticienne choisie doit rester compétente pour la prestation.
  useEffect(() => {
    if (praticienneId && !equipe.some((p) => p.id === praticienneId)) {
      setPraticienneId("");
    }
  }, [equipe, praticienneId]);

  useEffect(() => {
    if (!ouverte) return;
    let vivant = true;

    setChargement(true);
    void actionDisponibilites(serviceId, praticienneId || null).then((resultat) => {
      if (!vivant) return;
      const utiles = resultat
        .filter((j) => j.creneaux.length > 0)
        .map((j) => ({ date: j.date, heures: j.creneaux.map((c) => c.heure) }));
      setJours(utiles);
      setDate((actuelle) =>
        utiles.some((j) => j.date === actuelle) ? actuelle : (utiles[0]?.date ?? ""),
      );
      setChargement(false);
    });

    return () => {
      vivant = false;
    };
  }, [ouverte, serviceId, praticienneId]);

  const heuresDuJour = jours.find((j) => j.date === date)?.heures ?? [];

  useEffect(() => {
    if (!heuresDuJour.includes(heure)) setHeure(heuresDuJour[0] ?? "");
  }, [heuresDuJour, heure]);

  async function envoyer(evenement: React.FormEvent) {
    evenement.preventDefault();
    setEnvoi(true);
    setErreur(null);

    const retour = await actionReserverAuSalon({
      serviceId,
      praticienneId: praticienneId || null,
      date,
      heure,
      prenom,
      nom,
      telephone,
    });

    setEnvoi(false);
    if (!retour.ok) {
      setErreur(retour.erreur);
      return;
    }

    setPrenom("");
    setNom("");
    setTelephone("");
    setOuverte(false);
    surSucces();
  }

  return (
    <Dialog.Root open={ouverte} onOpenChange={setOuverte}>
      <Dialog.Trigger className="bouton bouton-petit">
        <span className="sm:hidden">+ RDV</span>
        <span className="hidden sm:inline">Nouveau rendez-vous</span>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/45" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto border-t border-ink bg-cream p-6 md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[32rem] md:border-t-0 md:border-l md:p-10">
          <Dialog.Title className="titre-section text-[1.75rem]">
            Nouveau rendez-vous
          </Dialog.Title>
          <Dialog.Description className="mt-3 text-[13px] text-ink/60">
            Pour un appel ou une cliente venue au studio. Seuls les créneaux réellement
            libres sont proposés.
          </Dialog.Description>

          <form onSubmit={envoyer} className="mt-8">
            <div className="grid gap-6">
              <label className="block">
                <span className="label text-ink/45">Prestation</span>
                <select
                  className="champ-encadre mt-2"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                >
                  {categories.map((groupe) => (
                    <optgroup key={groupe.categorie} label={groupe.categorie}>
                      {groupe.services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nom} — {dureeLisible(s.duree)} · {prixLisible(s.prix)}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="label text-ink/45">Praticienne</span>
                <select
                  className="champ-encadre mt-2"
                  value={praticienneId}
                  onChange={(e) => setPraticienneId(e.target.value)}
                >
                  <option value="">Peu importe</option>
                  {equipe.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nom}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="label text-ink/45">Jour</span>
                  <select
                    className="champ-encadre mt-2"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    disabled={chargement || jours.length === 0}
                  >
                    {jours.map((j) => (
                      <option key={j.date} value={j.date}>
                        {dateCourte(j.date)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="label text-ink/45">Heure</span>
                  <select
                    className="champ-encadre mt-2 tabular-nums"
                    value={heure}
                    onChange={(e) => setHeure(e.target.value)}
                    disabled={chargement || heuresDuJour.length === 0}
                  >
                    {heuresDuJour.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {!chargement && jours.length === 0 && (
                <p className="text-[13px] text-ink/60">
                  Aucun créneau libre sur les 14 prochains jours pour cette
                  combinaison.
                </p>
              )}

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <span className="label text-ink/45">Prénom</span>
                  <input
                    className="champ-encadre mt-2"
                    value={prenom}
                    onChange={(e) => setPrenom(e.target.value)}
                    required
                    maxLength={40}
                  />
                </label>
                <label className="block">
                  <span className="label text-ink/45">Nom</span>
                  <input
                    className="champ-encadre mt-2"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    required
                    maxLength={40}
                  />
                </label>
              </div>

              <label className="block">
                <span className="label text-ink/45">Téléphone</span>
                <input
                  className="champ-encadre mt-2 tabular-nums"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  inputMode="tel"
                  placeholder="29 340 101"
                  required
                />
              </label>
            </div>

            {erreur && (
              <p role="alert" className="mt-6 border-l-2 border-ink py-2 pl-4 text-[15px]">
                {erreur}
              </p>
            )}

            {service && date && heure && (
              <p className="mt-6 text-[13px] text-ink/55">
                {service.nom} · {dateLongue(date)} à {heure} ·{" "}
                {dureeLisible(service.duree)} · {prixLisible(service.prix)}
              </p>
            )}

            <div className="mt-8 flex items-center gap-6">
              <button
                type="submit"
                className="bouton"
                disabled={envoi || !date || !heure}
              >
                {envoi ? "Enregistrement…" : "Enregistrer"}
              </button>
              <Dialog.Close className="lien text-[13px] tracking-wide">
                Annuler
              </Dialog.Close>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ------------------------------------------------------------------ */
/*  Écran principal                                                    */
/* ------------------------------------------------------------------ */

export function Tableau({
  jour,
  rdvJour,
  valeurs,
  semaineInitiale,
}: {
  jour: string;
  rdvJour: RdvVue[];
  valeurs: IndicateursVue;
  semaineInitiale: SemaineVue;
}) {
  const router = useRouter();
  const [vue, setVue] = useState<"jour" | "semaine">("jour");
  const [semaine, setSemaine] = useState(semaineInitiale);
  const [chargementSemaine, setChargementSemaine] = useState(false);
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);

  // `router.refresh()` renvoie une semaine courante fraîche : on la reprend
  // tant que l'utilisatrice n'a pas navigué ailleurs.
  useEffect(() => {
    setSemaine((actuelle) =>
      actuelle.lundi === semaineInitiale.lundi ? semaineInitiale : actuelle,
    );
  }, [semaineInitiale]);

  async function naviguer(lundi: string) {
    setChargementSemaine(true);
    const resultat = await actionSemaine(lundi);
    setChargementSemaine(false);
    if (resultat) setSemaine(resultat);
    else router.refresh();
  }

  function annulerRdv(id: number) {
    setErreur(null);
    demarrer(async () => {
      const retour = await actionAnnuler(id);
      if (!retour.ok) setErreur(retour.erreur);
      router.refresh();
      if (semaine.lundi !== semaineInitiale.lundi) void naviguer(semaine.lundi);
    });
  }

  function apresCreation() {
    router.refresh();
    if (semaine.lundi !== semaineInitiale.lundi) void naviguer(semaine.lundi);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[color:var(--filet)] bg-cream/95 backdrop-blur-sm">
        <div className="contenu flex h-20 items-center justify-between gap-4 sm:gap-6">
          <div className="min-w-0">
            <p className="font-serif text-base tracking-[0.2em] uppercase sm:tracking-[0.3em]">
              Glow &amp; Co
            </p>
            <p className="label mt-0.5 text-ink/40">Espace salon</p>
          </div>

          <div className="flex items-center gap-6">
            <ModaleCreation surSucces={apresCreation} />
            <form action={actionDeconnexion}>
              <button type="submit" className="lien text-[13px] tracking-wide text-ink/60">
                <span className="sm:hidden">Sortir</span>
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main id="contenu" className="contenu py-12 md:py-16">
        <Indicateurs valeurs={valeurs} />

        <nav aria-label="Vues de l'agenda" className="mt-14 flex items-center gap-8">
          {(
            [
              ["jour", "Aujourd'hui"],
              ["semaine", "Semaine"],
            ] as const
          ).map(([cle, texte]) => (
            <button
              key={cle}
              type="button"
              onClick={() => setVue(cle)}
              className={`label ${vue === cle ? "lien lien-actif text-ink" : "text-ink/40"}`}
              aria-current={vue === cle ? "page" : undefined}
            >
              {texte}
            </button>
          ))}
        </nav>

        {erreur && (
          <p role="alert" className="mt-8 border-l-2 border-ink py-2 pl-4 text-[15px]">
            {erreur}
          </p>
        )}

        <div className="mt-10">
          {vue === "jour" ? (
            <VueJour
              date={jour}
              rdvs={rdvJour}
              surAnnulation={annulerRdv}
              enCours={enCours}
            />
          ) : (
            <VueSemaine
              semaine={semaine}
              surNavigation={naviguer}
              chargement={chargementSemaine}
            />
          )}
        </div>
      </main>
    </>
  );
}
