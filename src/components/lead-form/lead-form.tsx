"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Hammer,
  Home,
  Landmark,
  Layers,
  Lock,
  Phone,
  Sparkles,
  Store,
  TrendingUp,
  Trees,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioCard, RadioGroup } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { CITIES, DISTRICTS, type PropertyType, type SellTimeline } from "@/lib/demo-data";
import {
  estimateValue,
  intentScore,
  isValidEmail,
  isValidTunisianPhone,
  type Condition,
} from "@/lib/estimate";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Step definitions                                                   */
/* ------------------------------------------------------------------ */

const STEPS = [
  { id: "bien", title: "Votre bien", caption: "Type et localisation" },
  { id: "details", title: "Les détails", caption: "Surface et état" },
  { id: "projet", title: "Votre projet", caption: "Délai et motivation" },
  { id: "contact", title: "Vos coordonnées", caption: "Recevoir l'estimation" },
] as const;

const PROPERTY_OPTIONS: {
  value: PropertyType;
  title: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  { value: "appartement", title: "Appartement", description: "Étage dans un immeuble", icon: <Building2 /> },
  { value: "villa", title: "Villa", description: "Maison individuelle", icon: <Home /> },
  { value: "duplex", title: "Duplex", description: "Sur deux niveaux", icon: <Layers /> },
  { value: "terrain", title: "Terrain", description: "Lot nu, constructible ou non", icon: <Trees /> },
  { value: "local", title: "Local commercial", description: "Commerce, bureau, dépôt", icon: <Store /> },
];

const CONDITION_OPTIONS: { value: Condition; title: string; description: string; icon: React.ReactNode }[] = [
  { value: "neuf", title: "Neuf ou récent", description: "Livré il y a moins de 5 ans", icon: <Sparkles /> },
  { value: "bon", title: "Bon état", description: "Habitable en l'état", icon: <Check /> },
  { value: "rafraichir", title: "À rafraîchir", description: "Peinture, sols, cuisine", icon: <Hammer /> },
  { value: "renover", title: "À rénover", description: "Travaux importants à prévoir", icon: <Landmark /> },
];

const TIMELINE_OPTIONS: {
  value: SellTimeline;
  title: string;
  description: string;
}[] = [
  { value: "immediat", title: "Dès que possible", description: "Je suis prêt à signer un mandat maintenant" },
  { value: "3mois", title: "Dans les 3 mois", description: "Le projet est décidé, je prépare le dossier" },
  { value: "6mois", title: "Dans les 6 mois", description: "J'organise la suite avant de me lancer" },
  { value: "exploration", title: "Je me renseigne", description: "Je veux d'abord connaître la valeur du bien" },
];

const MOTIVATION_OPTIONS = [
  "Achat d'un bien plus grand",
  "Succession ou héritage",
  "Départ à l'étranger",
  "Besoin de liquidité",
  "Arbitrage d'investissement",
  "Autre raison",
];

/* ------------------------------------------------------------------ */
/*  Form state                                                         */
/* ------------------------------------------------------------------ */

interface FormState {
  propertyType: PropertyType | "";
  city: string;
  district: string;
  surface: number;
  rooms: number;
  condition: Condition | "";
  timeline: SellTimeline | "";
  motivation: string;
  notes: string;
  fullName: string;
  phone: string;
  email: string;
  consent: boolean;
}

const INITIAL: FormState = {
  propertyType: "",
  city: "",
  district: "",
  surface: 120,
  rooms: 3,
  condition: "",
  timeline: "",
  motivation: "",
  notes: "",
  fullName: "",
  phone: "",
  email: "",
  consent: false,
};

type Errors = Partial<Record<keyof FormState, string>>;

function validateStep(step: number, state: FormState): Errors {
  const errors: Errors = {};

  if (step === 0) {
    if (!state.propertyType) errors.propertyType = "Choisissez le type de bien.";
    if (!state.city) errors.city = "Sélectionnez une ville.";
    if (!state.district) errors.district = "Sélectionnez un quartier.";
  }

  if (step === 1) {
    if (!state.surface || state.surface < 15) errors.surface = "Indiquez une surface d'au moins 15 m².";
    if (!state.condition) errors.condition = "Indiquez l'état général du bien.";
  }

  if (step === 2) {
    if (!state.timeline) errors.timeline = "Précisez votre délai de vente.";
    if (!state.motivation) errors.motivation = "Sélectionnez une raison.";
  }

  if (step === 3) {
    if (state.fullName.trim().length < 3) errors.fullName = "Indiquez votre nom et prénom.";
    if (!isValidTunisianPhone(state.phone))
      errors.phone = "Numéro tunisien invalide (8 chiffres, ex. 20 123 456).";
    if (!isValidEmail(state.email)) errors.email = "Adresse e-mail invalide.";
    if (!state.consent) errors.consent = "Votre accord est nécessaire pour vous recontacter.";
  }

  return errors;
}

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence>
      {message ? (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="mt-1.5 text-[13px] font-medium text-destructive"
        >
          {message}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}

function StepHeading({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-xl leading-tight sm:text-2xl">{title}</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export function LeadForm() {
  const router = useRouter();
  const reduced = useReducedMotion();

  const [step, setStep] = React.useState(0);
  const [direction, setDirection] = React.useState(1);
  const [state, setState] = React.useState<FormState>(INITIAL);
  const [errors, setErrors] = React.useState<Errors>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submitPhase, setSubmitPhase] = React.useState(0);

  const headingRef = React.useRef<HTMLDivElement>(null);

  const set = React.useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }, []);

  const districts = state.city ? (DISTRICTS[state.city] ?? []) : [];

  // Live estimate. Only meaningful once type + city + surface exist.
  const estimate = React.useMemo(() => {
    if (!state.propertyType || !state.city) return null;
    return estimateValue({
      city: state.city,
      propertyType: state.propertyType,
      surface: state.surface,
      rooms: state.rooms,
      condition: state.condition || "bon",
    });
  }, [state.propertyType, state.city, state.surface, state.rooms, state.condition]);

  const goTo = React.useCallback((next: number, dir: number) => {
    setDirection(dir);
    setStep(next);
    // Move focus to the new step heading so screen readers announce it.
    requestAnimationFrame(() => headingRef.current?.focus());
  }, []);

  function handleNext() {
    const found = validateStep(step, state);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    if (step < STEPS.length - 1) goTo(step + 1, 1);
  }

  function handleBack() {
    if (step > 0) goTo(step - 1, -1);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const found = validateStep(3, state);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    setSubmitting(true);

    // DEMO: staged progress messages stand in for the real submit +
    // valuation round-trip. No network request is made.
    const phases = [700, 900, 800];
    for (let i = 0; i < phases.length; i += 1) {
      setSubmitPhase(i);
      await new Promise((resolve) => setTimeout(resolve, phases[i]));
    }

    const score = intentScore({
      timeline: state.timeline || "exploration",
      value: estimate?.mid ?? 0,
      hasEmail: Boolean(state.email),
      condition: state.condition || "bon",
    });

    try {
      sessionStorage.setItem(
        "egs:lead",
        JSON.stringify({ ...state, estimate, score, submittedAt: new Date().toISOString() }),
      );
    } catch {
      // Private browsing can refuse storage; the thank-you page has a fallback.
    }

    router.push("/merci");
  }

  // Matches the bar exactly, and starts at 25 % rather than 0 % — an
  // already-begun task is measurably more likely to be finished.
  const progress = ((step + 1) / STEPS.length) * 100;

  const slide = {
    enter: (dir: number) => ({ opacity: 0, x: reduced ? 0 : dir * 28 }),
    center: { opacity: 1, x: 0 },
    exit: (dir: number) => ({ opacity: 0, x: reduced ? 0 : dir * -28 }),
  };

  /* ---------------------------- Submitting ---------------------------- */

  if (submitting) {
    const messages = [
      "Analyse des transactions comparables du quartier…",
      "Calcul de la fourchette de valorisation…",
      "Attribution à un négociateur de votre secteur…",
    ];

    return (
      <div className="flex min-h-[520px] flex-col items-center justify-center rounded-2xl border border-border bg-card p-10 text-center">
        <div className="relative grid size-16 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
          <span className="relative grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
            <TrendingUp className="size-7" aria-hidden />
          </span>
        </div>

        <h2 className="mt-7 text-xl">Nous préparons votre estimation</h2>

        <div aria-live="polite" className="mt-2 min-h-6">
          <AnimatePresence mode="wait">
            <motion.p
              key={submitPhase}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="text-sm text-muted-foreground"
            >
              {messages[submitPhase]}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-7 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={{ width: "8%" }}
            animate={{ width: `${((submitPhase + 1) / 3) * 100}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          Merci de ne pas fermer cette page.
        </p>
      </div>
    );
  }

  /* ------------------------------- Form ------------------------------- */

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-2xl border border-border bg-card">
      {/* Progress header */}
      <div className="border-b border-border px-6 pb-5 pt-6 sm:px-8">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-[13px] font-medium text-muted-foreground">
            Étape <span className="tnum text-foreground">{step + 1}</span> sur{" "}
            <span className="tnum">{STEPS.length}</span> · {STEPS[step].caption}
          </p>
          <p className="tnum text-[13px] font-semibold text-primary">{Math.round(progress)} %</p>
        </div>

        <div
          className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={step + 1}
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-label="Progression du formulaire"
        >
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={false}
            animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <ol className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5">
          {STEPS.map((s, i) => (
            <li
              key={s.id}
              className={cn(
                "flex items-center gap-1.5 text-[12px]",
                i === step ? "font-medium text-foreground" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded-full text-[9px] font-semibold",
                  i < step
                    ? "bg-success text-success-foreground"
                    : i === step
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                )}
                aria-hidden
              >
                {i < step ? <Check className="size-2.5" strokeWidth={3} /> : i + 1}
              </span>
              {s.title}
            </li>
          ))}
        </ol>
      </div>

      {/* Step body */}
      <div className="overflow-hidden px-6 py-7 sm:px-8">
        <div ref={headingRef} tabIndex={-1} className="outline-none">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={step}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* ---------------------- STEP 1 ---------------------- */}
              {step === 0 && (
                <fieldset>
                  <legend className="sr-only">Votre bien</legend>
                  <StepHeading
                    title="Quel bien souhaitez-vous estimer ?"
                    hint="L'estimation est gratuite et sans engagement."
                  />

                  <RadioGroup
                    value={state.propertyType}
                    onValueChange={(v) => set("propertyType", v as PropertyType)}
                    aria-label="Type de bien"
                    aria-invalid={Boolean(errors.propertyType)}
                    aria-describedby={errors.propertyType ? "err-type" : undefined}
                    className="grid gap-2.5 sm:grid-cols-2"
                  >
                    {PROPERTY_OPTIONS.map((option) => (
                      <RadioCard
                        key={option.value}
                        value={option.value}
                        id={`type-${option.value}`}
                        title={option.title}
                        description={option.description}
                        icon={option.icon}
                      />
                    ))}
                  </RadioGroup>
                  <FieldError id="err-type" message={errors.propertyType} />

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="ville">Ville</Label>
                      <Select
                        value={state.city}
                        onValueChange={(v) => {
                          set("city", v);
                          set("district", "");
                        }}
                      >
                        <SelectTrigger
                          id="ville"
                          className="mt-2"
                          aria-invalid={Boolean(errors.city)}
                          aria-describedby={errors.city ? "err-ville" : undefined}
                        >
                          <SelectValue placeholder="Choisir une ville" />
                        </SelectTrigger>
                        <SelectContent>
                          {CITIES.map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldError id="err-ville" message={errors.city} />
                    </div>

                    <div>
                      <Label htmlFor="quartier">Quartier</Label>
                      <Select
                        value={state.district}
                        onValueChange={(v) => set("district", v)}
                        disabled={!state.city}
                      >
                        <SelectTrigger
                          id="quartier"
                          className="mt-2"
                          aria-invalid={Boolean(errors.district)}
                          aria-describedby={errors.district ? "err-quartier" : undefined}
                        >
                          <SelectValue
                            placeholder={state.city ? "Choisir un quartier" : "Choisissez d'abord la ville"}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {districts.map((district) => (
                            <SelectItem key={district} value={district}>
                              {district}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldError id="err-quartier" message={errors.district} />
                    </div>
                  </div>
                </fieldset>
              )}

              {/* ---------------------- STEP 2 ---------------------- */}
              {step === 1 && (
                <fieldset>
                  <legend className="sr-only">Les détails du bien</legend>
                  <StepHeading
                    title="Parlez-nous du bien"
                    hint="Ces éléments affinent la fourchette de valorisation."
                  />

                  <div className="rounded-xl border border-border bg-muted/30 p-5">
                    <div className="flex items-baseline justify-between">
                      <Label htmlFor="surface">Surface</Label>
                      <span className="tnum text-lg font-semibold">
                        {state.surface} <span className="text-sm text-muted-foreground">m²</span>
                      </span>
                    </div>

                    <Slider
                      className="mt-4"
                      value={[state.surface]}
                      min={15}
                      max={state.propertyType === "terrain" ? 2000 : 600}
                      step={5}
                      onValueChange={([v]) => set("surface", v)}
                      aria-label="Surface en mètres carrés"
                    />

                    <div className="mt-3 flex items-center gap-3">
                      <Input
                        id="surface"
                        type="number"
                        inputMode="numeric"
                        min={15}
                        value={state.surface}
                        onChange={(e) => set("surface", Number(e.target.value) || 0)}
                        className="h-10 w-28 tnum"
                        aria-invalid={Boolean(errors.surface)}
                        aria-describedby={errors.surface ? "err-surface" : undefined}
                      />
                      <span className="text-sm text-muted-foreground">
                        Ajustez au mètre près si vous le connaissez.
                      </span>
                    </div>
                    <FieldError id="err-surface" message={errors.surface} />
                  </div>

                  {state.propertyType !== "terrain" && (
                    <div className="mt-5">
                      <Label>Nombre de pièces</Label>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => set("rooms", n)}
                            aria-pressed={state.rooms === n}
                            className={cn(
                              "h-11 min-w-16 rounded-lg border px-4 text-sm font-medium transition-all",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                              state.rooms === n
                                ? "border-primary bg-primary/[0.07] text-primary ring-1 ring-primary"
                                : "border-border bg-background text-muted-foreground hover:border-foreground/20",
                            )}
                          >
                            S+{n}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-6">
                    <Label>État général</Label>
                    <RadioGroup
                      value={state.condition}
                      onValueChange={(v) => set("condition", v as Condition)}
                      aria-label="État général du bien"
                      className="mt-2.5 grid gap-2.5 sm:grid-cols-2"
                    >
                      {CONDITION_OPTIONS.map((option) => (
                        <RadioCard
                          key={option.value}
                          value={option.value}
                          title={option.title}
                          description={option.description}
                          icon={option.icon}
                        />
                      ))}
                    </RadioGroup>
                    <FieldError id="err-condition" message={errors.condition} />
                  </div>
                </fieldset>
              )}

              {/* ---------------------- STEP 3 ---------------------- */}
              {step === 2 && (
                <fieldset>
                  <legend className="sr-only">Votre projet de vente</legend>
                  <StepHeading
                    title="Où en êtes-vous dans votre projet ?"
                    hint="Cette réponse détermine l'accompagnement que nous vous proposons."
                  />

                  <RadioGroup
                    value={state.timeline}
                    onValueChange={(v) => set("timeline", v as SellTimeline)}
                    aria-label="Délai de vente"
                    className="grid gap-2.5"
                  >
                    {TIMELINE_OPTIONS.map((option) => (
                      <RadioCard
                        key={option.value}
                        value={option.value}
                        title={option.title}
                        description={option.description}
                      />
                    ))}
                  </RadioGroup>
                  <FieldError id="err-timeline" message={errors.timeline} />

                  <div className="mt-6">
                    <Label htmlFor="motivation">Raison principale de la vente</Label>
                    <Select value={state.motivation} onValueChange={(v) => set("motivation", v)}>
                      <SelectTrigger
                        id="motivation"
                        className="mt-2"
                        aria-invalid={Boolean(errors.motivation)}
                      >
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {MOTIVATION_OPTIONS.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FieldError id="err-motivation" message={errors.motivation} />
                  </div>

                  <div className="mt-5">
                    <Label htmlFor="notes">
                      Précisions <span className="font-normal text-muted-foreground">(facultatif)</span>
                    </Label>
                    <Textarea
                      id="notes"
                      value={state.notes}
                      onChange={(e) => set("notes", e.target.value)}
                      placeholder="Titre de propriété disponible, bien loué, travaux récents, contraintes de visite…"
                      className="mt-2"
                      maxLength={500}
                    />
                    <p className="mt-1.5 text-right text-xs text-muted-foreground tnum">
                      {state.notes.length} / 500
                    </p>
                  </div>
                </fieldset>
              )}

              {/* ---------------------- STEP 4 ---------------------- */}
              {step === 3 && (
                <fieldset>
                  <legend className="sr-only">Vos coordonnées</legend>
                  <StepHeading
                    title="Votre estimation est prête"
                    hint="Indiquez où l'envoyer. Un expert de votre secteur vous rappelle sous 24 h."
                  />

                  {estimate && (
                    <div className="mb-6 overflow-hidden rounded-xl border border-primary/30 bg-primary/[0.05] p-5">
                      <p className="text-xs font-medium uppercase tracking-wide text-primary">
                        Fourchette estimée pour votre bien
                      </p>
                      <p className="mt-2 select-none text-2xl font-semibold blur-[7px]" aria-hidden>
                        {formatCurrency(estimate.low)} – {formatCurrency(estimate.high)}
                      </p>
                      <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">
                        Complétez le formulaire pour afficher le montant détaillé et recevoir le
                        rapport comparatif de votre quartier.
                      </p>
                    </div>
                  )}

                  <div className="grid gap-4">
                    <div>
                      <Label htmlFor="nom">Nom et prénom</Label>
                      <Input
                        id="nom"
                        name="name"
                        autoComplete="name"
                        value={state.fullName}
                        onChange={(e) => set("fullName", e.target.value)}
                        placeholder="Ex. Sarra Ben Salah"
                        className="mt-2"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? "err-nom" : undefined}
                      />
                      <FieldError id="err-nom" message={errors.fullName} />
                    </div>

                    <div>
                      <Label htmlFor="tel">Téléphone</Label>
                      <div className="mt-2 flex">
                        <span className="inline-flex h-11 select-none items-center rounded-l-lg border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                          +216
                        </span>
                        <Input
                          id="tel"
                          name="tel"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel-national"
                          value={state.phone}
                          onChange={(e) => set("phone", e.target.value)}
                          placeholder="20 123 456"
                          className="rounded-l-none tnum"
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? "err-tel" : "hint-tel"}
                        />
                      </div>
                      {errors.phone ? (
                        <FieldError id="err-tel" message={errors.phone} />
                      ) : (
                        <p id="hint-tel" className="mt-1.5 text-xs text-muted-foreground">
                          Utilisé uniquement pour vous transmettre l&apos;estimation.
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="email">
                        E-mail <span className="font-normal text-muted-foreground">(facultatif)</span>
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={state.email}
                        onChange={(e) => set("email", e.target.value)}
                        placeholder="vous@exemple.tn"
                        className="mt-2"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? "err-email" : undefined}
                      />
                      <FieldError id="err-email" message={errors.email} />
                    </div>

                    <div className="mt-1 rounded-xl border border-border bg-muted/30 p-4">
                      <div className="flex gap-3">
                        <Checkbox
                          id="consent"
                          checked={state.consent}
                          onCheckedChange={(v) => set("consent", v === true)}
                          aria-invalid={Boolean(errors.consent)}
                          aria-describedby={errors.consent ? "err-consent" : undefined}
                          className="mt-0.5"
                        />
                        <Label htmlFor="consent" className="text-[13px] font-normal leading-relaxed">
                          J&apos;accepte d&apos;être contacté par téléphone ou WhatsApp au sujet de
                          l&apos;estimation de mon bien. Mes données ne sont ni revendues ni
                          partagées avec un tiers.
                        </Label>
                      </div>
                      <FieldError id="err-consent" message={errors.consent} />
                    </div>
                  </div>
                </fieldset>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Footer actions */}
      <div className="flex items-center gap-3 border-t border-border px-6 py-5 sm:px-8">
        {step > 0 && (
          <Button type="button" variant="ghost" onClick={handleBack} size="lg">
            <ArrowLeft />
            Retour
          </Button>
        )}

        <div className="ml-auto flex items-center gap-3">
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={handleNext} size="lg" className="min-w-40">
              Continuer
              <ArrowRight />
            </Button>
          ) : (
            <Button type="submit" size="lg" className="min-w-52">
              Recevoir mon estimation
              <ArrowRight />
            </Button>
          )}
        </div>
      </div>

      <p className="flex items-center justify-center gap-1.5 border-t border-border px-6 py-3.5 text-xs text-muted-foreground">
        <Lock className="size-3.5" aria-hidden />
        Connexion sécurisée · aucune donnée revendue ·{" "}
        <span className="inline-flex items-center gap-1">
          <Phone className="size-3.5" aria-hidden />
          rappel sous 24 h
        </span>
      </p>
    </form>
  );
}
