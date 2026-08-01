"use client";

import * as React from "react";
import {
  Bell,
  Building2,
  Check,
  Copy,
  CreditCard,
  Globe,
  KeyRound,
  MessageCircle,
  Palette,
  Plug,
  Route,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import { useTheme } from "next-themes";

import { PageBody, PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toaster";
import { usePending } from "@/hooks/use-demo-load";
import { CITIES, TEAM } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */

function SettingRow({
  title,
  description,
  children,
  htmlFor,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  htmlFor?: string;
}) {
  return (
    <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="min-w-0 max-w-md">
        <Label htmlFor={htmlFor} className="text-[13px]">
          {title}
        </Label>
        {description ? (
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      <div className="shrink-0 sm:min-w-56">{children}</div>
    </div>
  );
}

function SectionCard({
  icon: Icon,
  title,
  description,
  children,
  footer,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-start gap-3.5 border-b border-border p-5 sm:p-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{title}</h3>
          {description ? (
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </div>

      <div className="divide-y divide-border px-5 sm:px-6">{children}</div>

      {footer ? (
        <div className="flex justify-end gap-2 border-t border-border bg-muted/30 p-4 sm:px-6">
          {footer}
        </div>
      ) : null}
    </Card>
  );
}

/* ------------------------------------------------------------------ */

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { pending, run } = usePending();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const [agency, setAgency] = React.useState({
    name: "Immobilière Carthage",
    city: "Tunis",
    phone: "71 900 100",
    email: "contact@demo-agence.tn",
    website: "www.demo-agence.tn",
    pitch:
      "Agence indépendante spécialisée sur le Grand Tunis depuis 2009. Estimation gratuite sous 48 h.",
  });

  const [notifications, setNotifications] = React.useState({
    newLead: true,
    hotLead: true,
    appointment: true,
    dailyDigest: false,
    weeklyReport: true,
    sms: false,
  });

  const [automation, setAutomation] = React.useState({
    instantReply: true,
    followUp: true,
    reminder: true,
    reactivation: false,
    delayMinutes: "2",
  });

  const [routing, setRouting] = React.useState({
    mode: "secteur",
    threshold: "500000",
    roundRobin: true,
  });

  async function save(label: string) {
    await run(850);
    toast.success(label, { description: "Démonstration — aucune modification n'est persistée." });
  }

  return (
    <>
      <PageHeader
        title="Paramètres"
        description="Configurez votre agence, vos automatisations et la façon dont les leads sont distribués."
      />

      <PageBody>
        <Tabs defaultValue="agence">
          <TabsList className="flex-wrap">
            <TabsTrigger value="agence">
              <Building2 />
              Agence
            </TabsTrigger>
            <TabsTrigger value="equipe">
              <Users />
              Équipe
            </TabsTrigger>
            <TabsTrigger value="automatisations">
              <MessageCircle />
              Automatisations
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="integrations">
              <Plug />
              Intégrations
            </TabsTrigger>
          </TabsList>

          {/* ============================ AGENCE ========================== */}
          <TabsContent value="agence" className="space-y-5">
            <SectionCard
              icon={Building2}
              title="Identité de l'agence"
              description="Ces informations apparaissent sur votre formulaire d'estimation et dans les messages envoyés aux propriétaires."
              footer={
                <Button loading={pending} onClick={() => save("Informations enregistrées")}>
                  <Save />
                  Enregistrer
                </Button>
              }
            >
              <div className="grid gap-5 py-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="agency-name">Nom de l&apos;agence</Label>
                  <Input
                    id="agency-name"
                    value={agency.name}
                    onChange={(e) => setAgency({ ...agency, name: e.target.value })}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="agency-city">Ville principale</Label>
                  <Select
                    value={agency.city}
                    onValueChange={(v) => setAgency({ ...agency, city: v })}
                  >
                    <SelectTrigger id="agency-city" className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CITIES.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="agency-phone">Téléphone</Label>
                  <div className="mt-2 flex">
                    <span className="inline-flex h-11 select-none items-center rounded-l-lg border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                      +216
                    </span>
                    <Input
                      id="agency-phone"
                      value={agency.phone}
                      onChange={(e) => setAgency({ ...agency, phone: e.target.value })}
                      className="tnum rounded-l-none"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="agency-email">E-mail de contact</Label>
                  <Input
                    id="agency-email"
                    type="email"
                    value={agency.email}
                    onChange={(e) => setAgency({ ...agency, email: e.target.value })}
                    className="mt-2"
                  />
                </div>

                <div className="sm:col-span-2">
                  <Label htmlFor="agency-pitch">Présentation courte</Label>
                  <Textarea
                    id="agency-pitch"
                    value={agency.pitch}
                    onChange={(e) => setAgency({ ...agency, pitch: e.target.value })}
                    className="mt-2"
                    maxLength={240}
                  />
                  <p className="tnum mt-1.5 text-right text-xs text-muted-foreground">
                    {agency.pitch.length} / 240
                  </p>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              icon={Palette}
              title="Apparence"
              description="Le thème s'applique uniquement à votre session sur cet appareil."
            >
              <SettingRow
                title="Thème de l'interface"
                description="Le mode système suit les préférences de votre appareil."
              >
                <div className="flex rounded-lg border border-border p-0.5" role="group" aria-label="Thème">
                  {[
                    { value: "light", label: "Clair" },
                    { value: "dark", label: "Sombre" },
                    { value: "system", label: "Système" },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      variant={mounted && theme === option.value ? "secondary" : "ghost"}
                      size="sm"
                      className="flex-1"
                      aria-pressed={mounted && theme === option.value}
                      onClick={() => setTheme(option.value)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </SettingRow>

              <SettingRow
                title="Langue de l'interface"
                description="Le formulaire vendeur peut utiliser une langue différente de l'interface interne."
                htmlFor="lang"
              >
                <Select defaultValue="fr">
                  <SelectTrigger id="lang">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="ar">العربية</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </SettingRow>

              <SettingRow
                title="Devise et format"
                description="Utilisé partout dans les tableaux, graphiques et messages."
                htmlFor="currency"
              >
                <Select defaultValue="tnd">
                  <SelectTrigger id="currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tnd">Dinar tunisien (DT)</SelectItem>
                    <SelectItem value="eur">Euro (€)</SelectItem>
                  </SelectContent>
                </Select>
              </SettingRow>
            </SectionCard>

            <SectionCard
              icon={Route}
              title="Attribution des leads"
              description="Qui reçoit quel lead, et selon quelle règle."
              footer={
                <Button loading={pending} onClick={() => save("Règles d'attribution mises à jour")}>
                  <Save />
                  Enregistrer
                </Button>
              }
            >
              <SettingRow
                title="Mode d'attribution"
                description="Par secteur géographique, à tour de rôle, ou manuellement par le directeur."
                htmlFor="routing-mode"
              >
                <Select
                  value={routing.mode}
                  onValueChange={(v) => setRouting({ ...routing, mode: v })}
                >
                  <SelectTrigger id="routing-mode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="secteur">Par secteur géographique</SelectItem>
                    <SelectItem value="rotation">À tour de rôle</SelectItem>
                    <SelectItem value="performance">Selon la performance</SelectItem>
                    <SelectItem value="manuel">Manuel</SelectItem>
                  </SelectContent>
                </Select>
              </SettingRow>

              <SettingRow
                title="Seuil « dossier prioritaire »"
                description="Au-dessus de ce montant, le lead part directement au directeur d'agence."
                htmlFor="threshold"
              >
                <div className="flex">
                  <Input
                    id="threshold"
                    type="number"
                    value={routing.threshold}
                    onChange={(e) => setRouting({ ...routing, threshold: e.target.value })}
                    className="tnum rounded-r-none"
                  />
                  <span className="inline-flex h-11 select-none items-center rounded-r-lg border border-l-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                    DT
                  </span>
                </div>
              </SettingRow>

              <SettingRow
                title="Équilibrer la charge"
                description="Un négociateur ayant déjà beaucoup de dossiers ouverts reçoit moins de nouveaux leads."
              >
                <div className="flex sm:justify-end">
                  <Switch
                    checked={routing.roundRobin}
                    onCheckedChange={(v) => setRouting({ ...routing, roundRobin: v })}
                    aria-label="Équilibrer la charge entre négociateurs"
                  />
                </div>
              </SettingRow>
            </SectionCard>
          </TabsContent>

          {/* ============================ ÉQUIPE ========================== */}
          <TabsContent value="equipe" className="space-y-5">
            <SectionCard
              icon={Users}
              title="Membres de l'équipe"
              description="Cinq sièges utilisés sur les huit inclus dans votre formule Growth."
              footer={
                <Button onClick={() => toast.success("Invitation envoyée", { description: "Démonstration." })}>
                  Inviter un utilisateur
                </Button>
              }
            >
              <ul className="divide-y divide-border">
                {TEAM.map((member) => (
                  <li key={member.id} className="flex flex-wrap items-center gap-4 py-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {member.name
                        .split(" ")
                        .map((p) => p[0])
                        .slice(0, 2)
                        .join("")}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-[13px] font-medium">{member.name}</p>
                        {!member.active && <Badge variant="neutral">Désactivé</Badge>}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                    </div>

                    <div className="hidden text-right sm:block">
                      <p className="tnum text-[13px] font-medium">{member.leadsAssigned}</p>
                      <p className="text-[10px] text-muted-foreground">leads</p>
                    </div>

                    <div className="hidden text-right sm:block">
                      <p className="tnum text-[13px] font-medium">{member.mandatesWon}</p>
                      <p className="text-[10px] text-muted-foreground">mandats</p>
                    </div>

                    <div className="hidden text-right md:block">
                      <p
                        className={cn(
                          "tnum text-[13px] font-medium",
                          member.responseMinutes > 0 && member.responseMinutes <= 5
                            ? "text-success"
                            : member.responseMinutes > 10
                              ? "text-warning"
                              : "",
                        )}
                      >
                        {member.responseMinutes ? `${member.responseMinutes} min` : "—"}
                      </p>
                      <p className="text-[10px] text-muted-foreground">réponse</p>
                    </div>

                    <Select defaultValue={member.role}>
                      <SelectTrigger
                        className="h-9 w-36 shrink-0"
                        aria-label={`Rôle de ${member.name}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Directeur">Directeur</SelectItem>
                        <SelectItem value="Négociateur">Négociateur</SelectItem>
                        <SelectItem value="Assistante">Assistante</SelectItem>
                        <SelectItem value="Analyste">Analyste</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Retirer ${member.name} de l'équipe`}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => toast.success("Utilisateur retiré", { description: "Démonstration." })}
                    >
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </TabsContent>

          {/* ======================= AUTOMATISATIONS ====================== */}
          <TabsContent value="automatisations" className="space-y-5">
            <SectionCard
              icon={MessageCircle}
              title="Séquences WhatsApp"
              description="Les messages partent automatiquement et s'arrêtent dès qu'un négociateur répond manuellement."
              footer={
                <Button loading={pending} onClick={() => save("Automatisations enregistrées")}>
                  <Save />
                  Enregistrer
                </Button>
              }
            >
              <SettingRow
                title="Réponse instantanée"
                description="Premier message envoyé juste après la validation du formulaire d'estimation."
              >
                <div className="flex sm:justify-end">
                  <Switch
                    checked={automation.instantReply}
                    onCheckedChange={(v) => setAutomation({ ...automation, instantReply: v })}
                    aria-label="Activer la réponse instantanée"
                  />
                </div>
              </SettingRow>

              <SettingRow
                title="Délai avant envoi"
                description="Un délai très court paraît automatique ; deux minutes se lisent comme une vraie réactivité."
                htmlFor="delay"
              >
                <Select
                  value={automation.delayMinutes}
                  onValueChange={(v) => setAutomation({ ...automation, delayMinutes: v })}
                >
                  <SelectTrigger id="delay">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Immédiatement</SelectItem>
                    <SelectItem value="2">Après 2 minutes</SelectItem>
                    <SelectItem value="10">Après 10 minutes</SelectItem>
                    <SelectItem value="30">Après 30 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </SettingRow>

              <SettingRow
                title="Relance sans réponse (J+2)"
                description="Un rappel court si le propriétaire n'a pas répondu au premier message."
              >
                <div className="flex sm:justify-end">
                  <Switch
                    checked={automation.followUp}
                    onCheckedChange={(v) => setAutomation({ ...automation, followUp: v })}
                    aria-label="Activer la relance J+2"
                  />
                </div>
              </SettingRow>

              <SettingRow
                title="Rappel de rendez-vous"
                description="Envoyé 24 h puis 2 h avant chaque visite d'estimation."
              >
                <div className="flex sm:justify-end">
                  <Switch
                    checked={automation.reminder}
                    onCheckedChange={(v) => setAutomation({ ...automation, reminder: v })}
                    aria-label="Activer les rappels de rendez-vous"
                  />
                </div>
              </SettingRow>

              <SettingRow
                title="Réactivation à 90 jours"
                description="Recontacte les propriétaires « en réflexion » avec une estimation actualisée."
              >
                <div className="flex sm:justify-end">
                  <Switch
                    checked={automation.reactivation}
                    onCheckedChange={(v) => setAutomation({ ...automation, reactivation: v })}
                    aria-label="Activer la réactivation à 90 jours"
                  />
                </div>
              </SettingRow>
            </SectionCard>

            <SectionCard
              icon={Globe}
              title="Heures d'envoi"
              description="Aucun message automatique n'est envoyé en dehors de cette plage."
            >
              <div className="grid gap-5 py-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="from">Début</Label>
                  <Input id="from" type="time" defaultValue="08:30" className="tnum mt-2" />
                </div>
                <div>
                  <Label htmlFor="to">Fin</Label>
                  <Input id="to" type="time" defaultValue="20:00" className="tnum mt-2" />
                </div>
              </div>

              <div className="py-5">
                <p className="text-[13px] font-medium">Jours actifs</p>
                <div className="mt-3 flex flex-wrap gap-4">
                  {["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"].map(
                    (day, i) => (
                      <div key={day} className="flex items-center gap-2">
                        <Checkbox id={`day-${i}`} defaultChecked={i !== 6} />
                        <Label htmlFor={`day-${i}`} className="text-[13px] font-normal">
                          {day}
                        </Label>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </SectionCard>
          </TabsContent>

          {/* ========================= NOTIFICATIONS ====================== */}
          <TabsContent value="notifications">
            <SectionCard
              icon={Bell}
              title="Vos notifications"
              description="Ces réglages ne concernent que votre compte, pas ceux de votre équipe."
              footer={
                <Button loading={pending} onClick={() => save("Préférences enregistrées")}>
                  <Save />
                  Enregistrer
                </Button>
              }
            >
              {(
                [
                  ["newLead", "Nouveau lead", "À chaque formulaire d'estimation complété."],
                  ["hotLead", "Lead à fort potentiel", "Uniquement les leads dont le score dépasse 75."],
                  ["appointment", "Rendez-vous", "Confirmation, report ou annulation par un propriétaire."],
                  ["dailyDigest", "Résumé quotidien", "Un e-mail chaque matin à 8 h avec la liste à traiter."],
                  ["weeklyReport", "Rapport hebdomadaire", "Performance de l'agence chaque lundi."],
                  ["sms", "SMS d'urgence", "Pour les dossiers dépassant le seuil prioritaire."],
                ] as const
              ).map(([key, title, description]) => (
                <SettingRow key={key} title={title} description={description}>
                  <div className="flex sm:justify-end">
                    <Switch
                      checked={notifications[key]}
                      onCheckedChange={(v) => setNotifications({ ...notifications, [key]: v })}
                      aria-label={title}
                    />
                  </div>
                </SettingRow>
              ))}
            </SectionCard>
          </TabsContent>

          {/* ========================= INTÉGRATIONS ======================= */}
          <TabsContent value="integrations" className="space-y-5">
            <SectionCard
              icon={Plug}
              title="Connexions"
              description="Les services reliés à votre espace."
            >
              {[
                { name: "WhatsApp Business", detail: "+216 71 900 100 · vérifié par Meta", connected: true },
                { name: "Meta Ads", detail: "Compte publicitaire · 3 campagnes actives", connected: true },
                { name: "Google Ads", detail: "Compte publicitaire · 1 campagne active", connected: true },
                { name: "Google Calendar", detail: "Synchronisation bidirectionnelle des visites", connected: true },
                { name: "Mubawab", detail: "Diffusion automatique des mandats", connected: false },
                { name: "Zapier", detail: "Connecter n'importe quel outil externe", connected: false },
              ].map((integration) => (
                <div key={integration.name} className="flex items-center gap-4 py-4">
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-lg text-xs font-semibold",
                      integration.connected
                        ? "bg-success/12 text-success"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {integration.connected ? <Check className="size-4" /> : <Plug className="size-4" />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{integration.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{integration.detail}</p>
                  </div>

                  <Button
                    variant={integration.connected ? "ghost" : "outline"}
                    size="sm"
                    className="shrink-0"
                    onClick={() =>
                      toast.success(
                        integration.connected ? "Connexion révoquée" : "Connexion établie",
                        { description: "Démonstration." },
                      )
                    }
                  >
                    {integration.connected ? "Déconnecter" : "Connecter"}
                  </Button>
                </div>
              ))}
            </SectionCard>

            <SectionCard
              icon={KeyRound}
              title="Clé d'API"
              description="Pour connecter Estate Growth System à vos propres outils."
            >
              <div className="py-5">
                <Label htmlFor="api-key">Clé de production</Label>
                <div className="mt-2 flex gap-2">
                  <Input
                    id="api-key"
                    readOnly
                    value="egs_live_demo_0000000000000000"
                    className="font-mono text-xs"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Copier la clé d'API"
                    onClick={() => {
                      void navigator.clipboard.writeText("egs_live_demo_0000000000000000");
                      toast.success("Clé copiée", { description: "Clé de démonstration, sans effet." });
                    }}
                  >
                    <Copy />
                  </Button>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Clé factice affichée à des fins de démonstration. Ne partagez jamais une clé de
                  production réelle.
                </p>
              </div>
            </SectionCard>

            <SectionCard
              icon={CreditCard}
              title="Facturation"
              description="Formule Growth · 8 sièges · facturation mensuelle en dinars."
              footer={
                <>
                  <Button variant="outline">Voir les factures</Button>
                  <Button variant="outline">Changer de formule</Button>
                </>
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div>
                  <p className="text-[13px] font-medium">Prochain prélèvement</p>
                  <p className="mt-1 text-[13px] text-muted-foreground">1 septembre 2026</p>
                </div>
                <p className="tnum text-2xl font-semibold tracking-[-0.02em]">1 200 DT</p>
              </div>

              <Separator />

              <div className="flex items-center gap-3 py-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted">
                  <CreditCard className="size-4 text-muted-foreground" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="tnum text-[13px] font-medium">•••• •••• •••• 4242</p>
                  <p className="text-xs text-muted-foreground">Expire 04 / 28</p>
                </div>
                <Badge variant="success">Actif</Badge>
              </div>
            </SectionCard>
          </TabsContent>
        </Tabs>
      </PageBody>
    </>
  );
}
