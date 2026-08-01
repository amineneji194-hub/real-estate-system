"use client";

import * as React from "react";
import {
  ArrowLeft,
  Bot,
  Check,
  CheckCheck,
  CircleDot,
  MessageCircle,
  Paperclip,
  Pause,
  Search,
  Send,
  Smile,
  Sparkles,
  UserRound,
  Zap,
} from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toaster";
import { useDemoLoad } from "@/hooks/use-demo-load";
import {
  STATUS_META,
  THREADS,
  WHATSAPP_TEMPLATES,
  type WhatsAppMessage,
  type WhatsAppThread,
} from "@/lib/demo-data";
import { formatRelative, formatTime, initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function WhatsAppPage() {
  const { data, loading } = useDemoLoad(() => THREADS, 660);

  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [draft, setDraft] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [extraMessages, setExtraMessages] = React.useState<Record<string, WhatsAppMessage[]>>({});
  const [automationPaused, setAutomationPaused] = React.useState<Record<string, boolean>>({});

  const threads = data ?? [];

  // Select the first thread once data lands, but never override a user pick.
  React.useEffect(() => {
    if (!activeId && threads.length) setActiveId(threads[0].id);
  }, [threads, activeId]);

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return threads;
    return threads.filter(
      (t) =>
        t.contact.toLowerCase().includes(needle) ||
        t.city.toLowerCase().includes(needle) ||
        t.phone.includes(needle),
    );
  }, [threads, query]);

  const active = threads.find((t) => t.id === activeId) ?? null;
  const messages = active ? [...active.messages, ...(extraMessages[active.id] ?? [])] : [];

  const scrollRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, activeId]);

  async function send() {
    if (!draft.trim() || !active) return;

    setSending(true);
    const body = draft.trim();
    setDraft("");

    await new Promise((resolve) => setTimeout(resolve, 620));

    setExtraMessages((prev) => ({
      ...prev,
      [active.id]: [
        ...(prev[active.id] ?? []),
        {
          id: `local_${Date.now()}`,
          direction: "out",
          body,
          at: new Date().toISOString(),
          status: "livre",
        },
      ],
    }));
    setSending(false);
  }

  const unreadTotal = threads.reduce((sum, t) => sum + t.unread, 0);

  return (
    /* On desktop the inbox fills the shell exactly and each pane scrolls on
       its own, so the composer is always reachable without page scrolling. */
    <div className="flex flex-col lg:h-full">
      <PageHeader
        className="shrink-0"
        title="Relance WhatsApp"
        description="Les conversations automatisées et humaines avec vos propriétaires, au même endroit. L'automatisation s'arrête dès qu'un négociateur reprend la main."
        actions={
          <>
            <Badge variant={unreadTotal ? "destructive" : "neutral"}>
              <CircleDot />
              {unreadTotal} non lu{unreadTotal > 1 ? "s" : ""}
            </Badge>
            <Button
              variant="outline"
              onClick={() => toast.success("Séquence créée", { description: "Démonstration." })}
            >
              <Zap />
              Nouvelle séquence
            </Button>
          </>
        }
      />

      <div className="grid h-[72dvh] grid-cols-1 lg:h-auto lg:min-h-0 lg:flex-1 lg:grid-cols-[320px_minmax(0,1fr)_300px]">
        {/* ------------------------ Thread list ------------------------ */}
        <aside
          className={cn(
            "flex min-h-0 flex-col border-r border-border",
            active && "hidden lg:flex",
          )}
          aria-label="Conversations"
        >
          <div className="border-b border-border p-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher une conversation…"
                aria-label="Rechercher une conversation"
                className="h-10 pl-9"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {loading ? (
              <div className="space-y-1 p-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="flex gap-3 p-2.5">
                    <Skeleton className="size-10 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3.5 w-2/3" />
                      <Skeleton className="h-3 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted-foreground">
                Aucune conversation ne correspond à cette recherche.
              </p>
            ) : (
              <ul>
                {filtered.map((thread) => {
                  const last = [...thread.messages, ...(extraMessages[thread.id] ?? [])].at(-1);
                  const isActive = thread.id === activeId;

                  return (
                    <li key={thread.id}>
                      <button
                        onClick={() => setActiveId(thread.id)}
                        aria-current={isActive ? "true" : undefined}
                        className={cn(
                          "flex w-full gap-3 border-b border-border p-3 text-left transition-colors",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                          isActive ? "bg-accent" : "hover:bg-accent/50",
                        )}
                      >
                        <span className="relative shrink-0">
                          <span className="grid size-10 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                            {initials(thread.contact)}
                          </span>
                          {thread.sequence && (
                            <span
                              className="absolute -bottom-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-card"
                              title="Séquence automatique active"
                            >
                              <Bot className="size-2.5" aria-hidden />
                            </span>
                          )}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="truncate text-[13px] font-medium">{thread.contact}</span>
                            <span className="shrink-0 text-[10px] text-muted-foreground">
                              {last ? formatRelative(last.at) : ""}
                            </span>
                          </span>
                          <span className="mt-0.5 flex items-center gap-1.5">
                            <span className="line-clamp-1 flex-1 text-xs text-muted-foreground">
                              {last?.direction === "out" ? "Vous : " : ""}
                              {last?.body}
                            </span>
                            {thread.unread > 0 && (
                              <span className="tnum grid size-4 shrink-0 place-items-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
                                {thread.unread}
                              </span>
                            )}
                          </span>
                          <span className="mt-1.5 flex items-center gap-1.5">
                            <span
                              className={cn("size-1.5 rounded-full", STATUS_META[thread.stage].dot)}
                              aria-hidden
                            />
                            <span className="text-[10px] text-muted-foreground">
                              {STATUS_META[thread.stage].label} · {thread.city}
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* ----------------------- Conversation ------------------------ */}
        <section
          className={cn("flex min-h-0 flex-col", !active && "hidden lg:flex")}
          aria-label="Conversation"
        >
          {loading ? (
            <ConversationSkeleton />
          ) : !active ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
              <MessageCircle className="size-10 text-muted-foreground" aria-hidden />
              <p className="mt-4 text-sm font-medium">Sélectionnez une conversation</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center gap-3 border-b border-border p-3 sm:px-5">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="lg:hidden"
                  onClick={() => setActiveId(null)}
                  aria-label="Retour à la liste"
                >
                  <ArrowLeft />
                </Button>

                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                  {initials(active.contact)}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium">{active.contact}</p>
                  <p className="tnum truncate text-xs text-muted-foreground">{active.phone}</p>
                </div>

                {active.sequence && (
                  <Button
                    variant={automationPaused[active.id] ? "outline" : "subtle"}
                    size="sm"
                    onClick={() => {
                      setAutomationPaused((prev) => ({ ...prev, [active.id]: !prev[active.id] }));
                      toast.success(
                        automationPaused[active.id]
                          ? "Séquence reprise"
                          : "Séquence mise en pause",
                        { description: "Démonstration." },
                      );
                    }}
                  >
                    {automationPaused[active.id] ? <Bot /> : <Pause />}
                    <span className="hidden sm:inline">
                      {automationPaused[active.id] ? "Reprendre l'auto" : "Reprendre la main"}
                    </span>
                  </Button>
                )}
              </div>

              {/* Automation banner */}
              {active.sequence && !automationPaused[active.id] && (
                <div className="flex items-center gap-2 border-b border-border bg-primary/[0.05] px-4 py-2 text-xs sm:px-5">
                  <Bot className="size-3.5 shrink-0 text-primary" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">
                    Séquence « {active.sequence} » active — étape{" "}
                    <span className="tnum font-medium">{active.sequenceStep}/4</span>
                  </span>
                  <span className="hidden shrink-0 text-muted-foreground sm:inline">
                    S&apos;arrête dès votre première réponse manuelle
                  </span>
                </div>
              )}

              {/* Messages */}
              <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:px-5">
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
              </div>

              {/* Templates */}
              <div className="border-t border-border px-4 py-2.5 sm:px-5">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                    Modèles :
                  </span>
                  {WHATSAPP_TEMPLATES.slice(0, 4).map((template) => (
                    <button
                      key={template.id}
                      onClick={() =>
                        setDraft(
                          template.body
                            .replace("{{prenom}}", active.contact.split(" ")[0])
                            .replace("{{agent}}", "Sarra")
                            .replace("{{agence}}", "Immobilière Carthage")
                            .replace("{{ville}}", active.city),
                        )
                      }
                      className="shrink-0 rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {template.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Composer */}
              <div className="border-t border-border p-3 sm:px-5 sm:py-4">
                <div className="flex items-end gap-2">
                  <Button variant="ghost" size="icon" aria-label="Joindre un fichier" className="shrink-0">
                    <Paperclip />
                  </Button>

                  <div className="min-w-0 flex-1">
                    <label htmlFor="composer" className="sr-only">
                      Écrire un message à {active.contact}
                    </label>
                    <Textarea
                      id="composer"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          void send();
                        }
                      }}
                      placeholder="Écrire un message…"
                      className="min-h-11 max-h-32 resize-none py-2.5"
                      rows={1}
                      aria-describedby="composer-hint"
                    />
                    <p id="composer-hint" className="sr-only">
                      Appuyez sur Entrée pour envoyer, Maj + Entrée pour insérer un retour à la
                      ligne.
                    </p>
                  </div>

                  <Button variant="ghost" size="icon" aria-label="Ajouter un emoji" className="shrink-0">
                    <Smile />
                  </Button>

                  <Button
                    size="icon"
                    onClick={() => void send()}
                    disabled={!draft.trim()}
                    loading={sending}
                    aria-label="Envoyer le message"
                    className="shrink-0"
                  >
                    {!sending && <Send />}
                  </Button>
                </div>
              </div>
            </>
          )}
        </section>

        {/* ------------------------ Context panel ---------------------- */}
        <aside
          className="hidden min-h-0 flex-col overflow-y-auto border-l border-border p-4 lg:flex"
          aria-label="Contexte du lead"
        >
          {loading || !active ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
          ) : (
            <>
              <Card className="p-4">
                <p className="text-xs font-medium text-muted-foreground">Lead lié</p>
                <p className="mt-1.5 text-sm font-semibold">{active.contact}</p>
                <p className="tnum mt-0.5 text-xs text-muted-foreground">{active.phone}</p>

                <Separator className="my-3.5" />

                <dl className="space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Étape</dt>
                    <dd className="font-medium">{STATUS_META[active.stage].label}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Ville</dt>
                    <dd className="font-medium">{active.city}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Messages</dt>
                    <dd className="tnum font-medium">{messages.length}</dd>
                  </div>
                </dl>

                <Button variant="outline" size="sm" className="mt-4 w-full">
                  <UserRound />
                  Ouvrir la fiche
                </Button>
              </Card>

              <Card className="mt-4 p-4">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-primary" aria-hidden />
                  <p className="text-xs font-medium">Réponses suggérées</p>
                </div>

                <div className="mt-3 space-y-2">
                  {[
                    "Proposer un créneau de visite cette semaine",
                    "Envoyer le comparatif de quartier",
                    "Rassurer sur la gratuité de l'estimation",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setDraft(suggestion)}
                      className="w-full rounded-lg border border-border p-2.5 text-left text-xs leading-relaxed transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </Card>

              <Card className="mt-4 p-4">
                <p className="text-xs font-medium text-muted-foreground">Séquences disponibles</p>
                <ul className="mt-3 space-y-2">
                  {WHATSAPP_TEMPLATES.map((template) => (
                    <li
                      key={template.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="min-w-0 truncate">{template.name}</span>
                      <Badge variant="neutral" className="shrink-0 text-[10px]">
                        {template.tag}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </Card>

              <p className="mt-4 rounded-lg bg-muted/50 p-3 text-[11px] leading-relaxed text-muted-foreground">
                Les modèles doivent être validés par Meta avant leur première utilisation hors
                fenêtre de 24 h. Estate Growth System gère la soumission pour vous.
              </p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function MessageBubble({ message }: { message: WhatsAppMessage }) {
  const outbound = message.direction === "out";

  return (
    <div className={cn("flex", outbound ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed sm:max-w-[70%]",
          outbound
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-muted text-foreground",
        )}
      >
        {message.automated && (
          <span
            className={cn(
              "mb-1 flex items-center gap-1 text-[10px] font-medium",
              outbound ? "text-primary-foreground/70" : "text-muted-foreground",
            )}
          >
            <Bot className="size-2.5" aria-hidden />
            Message automatique
          </span>
        )}

        <p className="whitespace-pre-wrap">{message.body}</p>

        <span
          className={cn(
            "tnum mt-1 flex items-center justify-end gap-1 text-[10px]",
            outbound ? "text-primary-foreground/70" : "text-muted-foreground",
          )}
        >
          {formatTime(message.at)}
          {outbound &&
            (message.status === "lu" ? (
              <CheckCheck className="size-3" aria-label="Lu" />
            ) : message.status === "livre" ? (
              <CheckCheck className="size-3 opacity-60" aria-label="Livré" />
            ) : (
              <Check className="size-3 opacity-60" aria-label="Envoyé" />
            ))}
        </span>
      </div>
    </div>
  );
}

function ConversationSkeleton() {
  return (
    <>
      <div className="flex items-center gap-3 border-b border-border p-3 sm:px-5">
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="h-3 w-28" />
        </div>
      </div>

      <div className="flex-1 space-y-4 p-4 sm:px-5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={cn("flex", i % 2 === 0 ? "justify-end" : "justify-start")}>
            <Skeleton
              className="h-16 rounded-2xl"
              style={{ width: i % 2 === 0 ? "62%" : "48%" }}
            />
          </div>
        ))}
      </div>

      <div className="border-t border-border p-3 sm:px-5 sm:py-4">
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
    </>
  );
}
