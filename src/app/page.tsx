import Link from "next/link";

import { BarreReservation } from "@/components/barre-reservation";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Photo, PhotoEncadree } from "@/components/photo";
import { Ornement } from "@/components/visuels";
import { getService, servicesParCategorie } from "@/lib/catalogue";
import { SALON } from "@/lib/salon";
import { dureeLisible, prixLisible } from "@/lib/time";

/**
 * Témoignages d'exemple. À remplacer par les avis réels des clientes
 * (Instagram, Google) avant la mise en ligne : rien ici n'est authentique.
 */
const AVIS = [
  {
    texte:
      "Safa a fait mon make-up de mariée et celui de ma mère. Dix heures de fête, aucune retouche. Elle a écouté ce que je voulais au lieu de m'imposer sa mode.",
    nom: "Ines B.",
    prestation: "Make-up mariée",
  },
  {
    texte:
      "Je viens chez Rim pour ma couleur depuis deux ans. C'est la première fois qu'un salon respecte mes cheveux au lieu de les cramer. Et l'ambiance est douce, jamais pressée.",
    nom: "Rania T.",
    prestation: "Coloration",
  },
  {
    texte:
      "Le Hammam Spa Aroussa avant mon mariage : trois heures hors du temps. Nour prend soin de chaque détail. J'y suis retournée juste pour le plaisir.",
    nom: "Mariem G.",
    prestation: "Hammam Spa Aroussa",
  },
];

const INFOS = [
  { label: "Adresse", lignes: [SALON.adresse, SALON.ville] },
  { label: "Horaires", lignes: ["7 jours sur 7", "10 h – 19 h"] },
  { label: "Téléphone", lignes: [SALON.telephone], lien: `tel:+${SALON.telephoneInternational}` },
  { label: "Instagram", lignes: [`@${SALON.instagram}`], lien: SALON.instagramUrl },
];

function EnTeteSection({
  numero,
  titre,
  id,
}: {
  numero: string;
  titre: string;
  id?: string;
}) {
  return (
    <p className="label text-gold" id={id}>
      {numero} — {titre}
    </p>
  );
}

export default function Accueil() {
  const categories = servicesParCategorie();
  const mariee = getService("makeup-mariee");
  const hammam = getService("hammam-spa-aroussa");

  return (
    <>
      <SiteHeader />

      <main id="contenu" className="relative z-1 pb-[5.5rem] md:pb-0">
        {/* ---------------------------------------------------------- */}
        {/* Hero                                                        */}
        {/* ---------------------------------------------------------- */}
        <section className="relative flex min-h-[calc(100svh-5rem)] items-center overflow-hidden">
          <div className="pointer-events-none absolute inset-0 md:left-auto md:w-[42%]">
            <Photo
              nom="hero"
              priority
              sizes="(min-width: 768px) 42vw, 100vw"
              className="fondu-gauche h-full w-full"
            />
            {/* Sur mobile la photo passe derrière le titre : un voile crème
                garde le texte lisible sans l'assombrir. */}
            <div className="absolute inset-0 bg-cream/78 md:hidden" />
          </div>

          <div className="contenu relative w-full py-20">
            <Reveal>
              <p className="label text-gold">Hammam-Lif · Depuis {SALON.fondee}</p>
            </Reveal>

            <Reveal delai={0.08}>
              <h1 className="mt-9 font-serif text-[40px] leading-[1.02] tracking-[0.06em] uppercase md:mt-12 md:text-[72px]">
                Glow &amp; Co
              </h1>
            </Reveal>

            <Reveal delai={0.16}>
              <p className="mt-7 max-w-md text-[15px] tracking-[0.02em] text-ink/70 md:mt-9 md:text-base">
                {SALON.baseline} · Hammam-Lif
              </p>
            </Reveal>

            <Reveal delai={0.24}>
              <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-5 md:mt-16">
                <Link href="/reservation" className="bouton">
                  Réserver
                </Link>
                <Link href="#prestations" className="lien text-[13px] tracking-wide">
                  Voir les prestations
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/* Phrase d'intro                                              */}
        {/* ---------------------------------------------------------- */}
        <section className="section filet">
          <div className="contenu">
            <Reveal className="max-w-3xl">
              <p className="exergue">
                Un studio, trois mains, et le temps qu'il faut. Depuis {SALON.fondee},{" "}
                {SALON.fondatrice} et son équipe reçoivent à Boumhal Bel Air les femmes
                qui veulent qu'on regarde leurs cheveux, leur peau et leur visage avant
                de sortir un pinceau.
              </p>
            </Reveal>
            <Reveal delai={0.1}>
              <Ornement className="mt-14 h-16 w-3" />
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/* 01 — Prestations : liste éditoriale, jamais une grille      */}
        {/* ---------------------------------------------------------- */}
        <section id="prestations" className="section filet scroll-mt-24">
          <div className="contenu">
            <div className="md:flex md:items-end md:justify-between md:gap-10">
              <div>
                <EnTeteSection numero="01" titre="Prestations" />
                <h2 className="titre-section mt-6 max-w-xl">
                  La carte du studio
                </h2>
              </div>
              <p className="mt-6 max-w-sm text-[15px] text-ink/65 md:mt-0 md:text-right">
                Durées réelles, prix en dinars. Chaque rendez-vous est réservé pour
                vous seule&nbsp;: aucune prestation n'est menée en parallèle.
              </p>
            </div>

            <Reveal delai={0.06}>
              <div className="mt-14 grid grid-cols-2 gap-3 md:mt-20 md:gap-6">
                <Photo
                  nom="atelier"
                  sizes="(min-width: 768px) 38vw, 46vw"
                  className="h-44 w-full sm:h-64 md:h-[24rem]"
                />
                <Photo
                  nom="ongles"
                  sizes="(min-width: 768px) 38vw, 46vw"
                  className="h-44 w-full sm:h-64 md:mt-16 md:h-[24rem]"
                />
              </div>
            </Reveal>

            <div className="mt-16 md:mt-28">
              {categories.map((groupe, index) => (
                <Reveal key={groupe.categorie} delai={index * 0.04}>
                  <div className="mt-14 first:mt-0">
                    <div className="filet-or flex items-baseline gap-4 pt-5">
                      <span className="label text-ink/45">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="label text-ink">{groupe.categorie}</h3>
                    </div>

                    <ul>
                      {groupe.services.map((service) => (
                        <li key={service.id} className="filet">
                          <Link
                            href={`/reservation?prestation=${service.id}`}
                            className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-5 md:py-6"
                          >
                            <span className="flex min-w-0 shrink flex-col">
                              <span className="font-serif text-xl md:text-2xl">
                                <span className="lien">{service.nom}</span>
                              </span>
                              {service.note && (
                                <span className="mt-1 text-[13px] text-ink/55">
                                  {service.note}
                                </span>
                              )}
                            </span>
                            <span className="flex shrink-0 items-baseline gap-6 tabular-nums md:gap-10">
                              <span className="text-[13px] tracking-wide text-ink/55">
                                {dureeLisible(service.duree)}
                              </span>
                              <span className="min-w-[4.5rem] text-right font-serif text-xl md:text-2xl">
                                {prixLisible(service.prix)}
                              </span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="filet mt-16 pt-10">
              <Link href="/reservation" className="bouton">
                Prendre rendez-vous
              </Link>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/* 02 — Mariage                                                */}
        {/* ---------------------------------------------------------- */}
        <section id="mariage" className="section filet scroll-mt-24">
          <div className="contenu grid gap-14 md:grid-cols-[1fr_1.05fr] md:items-center md:gap-20">
            <Reveal>
              <PhotoEncadree
                nom="mariage"
                sizes="(min-width: 768px) 46vw, 100vw"
                className="h-[26rem] w-full md:h-[38rem]"
              />
            </Reveal>

            <Reveal delai={0.1}>
              <div>
                <EnTeteSection numero="02" titre="Mariage" />
                <h2 className="titre-section mt-6">
                  Le jour où
                  <br />
                  tout se voit
                </h2>
                <p className="mt-8 max-w-md text-[15px] leading-[1.85] text-ink/70">
                  {SALON.fondatrice} accompagne les mariées de Hammam-Lif et de tout
                  Ben Arous depuis {SALON.fondee}. Essai make-up avant le jour J,
                  chignon ou brushing travaillé, tenue garantie du matin jusqu'à la fin
                  de la soirée. Le studio se réserve entièrement pour vous et vos
                  proches si vous le souhaitez.
                </p>

                <dl className="filet mt-10 pt-6">
                  {mariee && (
                    <div className="flex items-baseline justify-between gap-6 py-3">
                      <dt className="text-[15px]">Make-up mariée</dt>
                      <dd className="shrink-0 text-[13px] tracking-wide text-ink/60 tabular-nums">
                        {dureeLisible(mariee.duree)} · {prixLisible(mariee.prix)}
                      </dd>
                    </div>
                  )}
                  {hammam && (
                    <div className="filet flex items-baseline justify-between gap-6 py-3">
                      <dt className="text-[15px]">Hammam Spa Aroussa</dt>
                      <dd className="shrink-0 text-[13px] tracking-wide text-ink/60 tabular-nums">
                        {dureeLisible(hammam.duree)} · {prixLisible(hammam.prix)}
                      </dd>
                    </div>
                  )}
                </dl>

                <Link
                  href="/reservation?prestation=makeup-mariee"
                  className="bouton bouton-ligne mt-10"
                >
                  Réserver un essai
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/* 03 — Hammam Spa Aroussa                                     */}
        {/* ---------------------------------------------------------- */}
        <section id="hammam" className="section filet scroll-mt-24">
          <div className="contenu">
            <div className="grid gap-12 md:grid-cols-[1fr_1.4fr] md:items-end md:gap-20">
              <Reveal>
                <div>
                  <EnTeteSection numero="03" titre="Hammam & Spa" />
                  <h2 className="titre-section mt-6">
                    Hammam
                    <br />
                    Spa Aroussa
                  </h2>
                </div>
              </Reveal>

              <Reveal delai={0.08}>
                <p className="max-w-lg text-[15px] leading-[1.85] text-ink/70">
                  Le rituel complet de la mariée tunisienne, en trois heures&nbsp;:
                  gommage au savon noir, gant de kessa, masque au ghassoul, enveloppement
                  et modelage. On en ressort la peau nette et l'esprit ailleurs. À
                  réserver idéalement deux à trois jours avant la cérémonie.
                </p>
              </Reveal>
            </div>

            <Reveal delai={0.12}>
              <Photo
                nom="hammam"
                sizes="100vw"
                className="mt-14 h-64 w-full md:mt-20 md:h-[34rem]"
              />
            </Reveal>

            <Reveal delai={0.16}>
              <div className="filet mt-10 flex flex-wrap items-center justify-between gap-6 pt-6">
                <p className="text-[13px] tracking-wide text-ink/60 tabular-nums">
                  {hammam && `${dureeLisible(hammam.duree)} · ${prixLisible(hammam.prix)} · avec Nour`}
                </p>
                <Link
                  href="/reservation?prestation=hammam-spa-aroussa"
                  className="bouton bouton-ligne"
                >
                  Réserver le rituel
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/* 04 — Avis                                                   */}
        {/* ---------------------------------------------------------- */}
        <section className="section filet">
          <div className="contenu">
            <EnTeteSection numero="04" titre="Elles en parlent" />

            <div className="mt-14 grid gap-px md:mt-20 md:grid-cols-3 md:bg-[color:var(--filet)]">
              {AVIS.map((avis, index) => (
                <Reveal key={avis.nom} delai={index * 0.07} className="bg-cream">
                  <figure className="filet h-full pt-8 md:border-t-0 md:px-8 md:first:pl-0 md:last:pr-0">
                    <blockquote className="font-serif text-xl leading-[1.5] md:text-[1.375rem]">
                      « {avis.texte} »
                    </blockquote>
                    <figcaption className="mt-7 text-[13px] tracking-wide text-ink/55">
                      {avis.nom} — {avis.prestation}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>

            <p className="mt-12 text-xs text-ink/40 italic">
              Témoignages d'exemple, à remplacer par les avis réels des clientes.
            </p>
          </div>
        </section>

        {/* ---------------------------------------------------------- */}
        {/* 05 — Infos pratiques                                        */}
        {/* ---------------------------------------------------------- */}
        <section id="infos" className="section filet scroll-mt-24">
          <div className="contenu">
            <EnTeteSection numero="05" titre="Infos pratiques" />

            <div className="mt-14 grid gap-10 sm:grid-cols-2 md:mt-20 md:grid-cols-4">
              {INFOS.map((info) => (
                <div key={info.label} className="filet-or pt-5">
                  <p className="label text-ink/45">{info.label}</p>
                  <div className="mt-4 space-y-1 text-[15px]">
                    {info.lignes.map((ligne) =>
                      info.lien ? (
                        <p key={ligne}>
                          <a
                            href={info.lien}
                            className="lien"
                            {...(info.lien.startsWith("http")
                              ? { target: "_blank", rel: "noreferrer" }
                              : {})}
                          >
                            {ligne}
                          </a>
                        </p>
                      ) : (
                        <p key={ligne}>{ligne}</p>
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="filet mt-16 flex flex-wrap items-center justify-between gap-8 pt-10">
              <p className="exergue max-w-md">
                On vous attend à Boumhal Bel Air, près de la station Shell.
              </p>
              <Link href="/reservation" className="bouton">
                Réserver
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <BarreReservation />
    </>
  );
}
