"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  CalendarDays,
  ChevronsUpDown,
  Command,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  MessageCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";

import { Logo, Logomark } from "@/components/brand";
import { DemoBanner } from "@/components/demo-banner";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InfoTip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const NAV = [
  {
    group: "Pilotage",
    items: [
      { href: "/dashboard", label: "Pipeline", icon: LayoutGrid, badge: "14" },
      { href: "/analytics", label: "Analytics", icon: BarChart3, badge: null },
    ],
  },
  {
    group: "Conversion",
    items: [
      { href: "/rendez-vous", label: "Rendez-vous", icon: CalendarDays, badge: "6" },
      { href: "/whatsapp", label: "WhatsApp", icon: MessageCircle, badge: "3" },
    ],
  },
  {
    group: "Administration",
    items: [
      { href: "/parametres", label: "Paramètres", icon: Settings, badge: null },
      { href: "/admin", label: "Administration", icon: Shield, badge: null },
    ],
  },
];

const ALL_ITEMS = NAV.flatMap((g) => g.items);

/* ------------------------------------------------------------------ */

function SidebarContent({
  collapsed,
  pathname,
  onNavigate,
}: {
  collapsed: boolean;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      <div className={cn("flex h-16 items-center border-b border-border px-4", collapsed && "justify-center px-0")}>
        <Link
          href="/"
          onClick={onNavigate}
          className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {collapsed ? <Logomark /> : <Logo />}
          <span className="sr-only">Estate Growth System</span>
        </Link>
      </div>

      <nav aria-label="Navigation de l'application" className="flex-1 overflow-y-auto px-3 py-4">
        {NAV.map((group) => (
          <div key={group.group} className="mb-6 last:mb-0">
            {!collapsed && (
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {group.group}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = pathname === item.href;
                const link = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      collapsed && "justify-center px-0",
                      active
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-y-1 -left-3 w-0.5 rounded-r-full bg-primary"
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}
                    <item.icon className="size-[18px] shrink-0" aria-hidden />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.badge && (
                          <Badge variant={active ? "default" : "neutral"} className="tnum shrink-0">
                            {item.badge}
                          </Badge>
                        )}
                      </>
                    )}
                  </Link>
                );

                return (
                  <li key={item.href}>
                    {collapsed ? <InfoTip label={item.label}>{link}</InfoTip> : link}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div className="border-t border-border p-3">
          <div className="rounded-xl bg-muted/50 p-4">
            <div className="flex items-center gap-2 text-[13px] font-medium">
              <LifeBuoy className="size-4 text-primary" aria-hidden />
              Besoin d&apos;aide ?
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Votre accompagnateur répond en moins de 4 heures ouvrées.
            </p>
            <Button variant="outline" size="sm" className="mt-3 w-full">
              Ouvrir le support
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const current = ALL_ITEMS.find((item) => item.href === pathname);

  // ⌘K / Ctrl+K opens search. Demo-only: focuses the field.
  const searchRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    /* The shell owns the viewport: the banner spans full width so the sidebar
       header and the topbar stay on the same baseline, and scrolling happens
       inside <main> rather than on <body>. That lets a page opt into a
       fixed-height layout (the WhatsApp inbox) without fighting the shell. */
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <DemoBanner className="shrink-0" />

      <div className="flex min-h-0 flex-1">
        {/* ------------------------ Desktop sidebar ------------------------ */}
        <aside
          className={cn(
            "hidden h-full shrink-0 flex-col overflow-y-auto border-r border-border bg-card/40 transition-[width] duration-300 lg:flex",
            collapsed ? "w-[68px]" : "w-64",
          )}
        >
          <SidebarContent collapsed={collapsed} pathname={pathname} />
        </aside>

      {/* ------------------------- Mobile drawer ------------------------- */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              aria-hidden
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-card lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Menu de navigation"
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-3.5 z-10"
                aria-label="Fermer le menu"
              >
                <X />
              </Button>
              <SidebarContent
                collapsed={false}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ---------------------------- Main ---------------------------- */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="z-30 shrink-0 border-b border-border glass">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Ouvrir le menu"
            >
              <PanelLeftOpen />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="hidden lg:inline-flex"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Déployer le menu" : "Réduire le menu"}
            >
              {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            </Button>

            <div className="hidden min-w-0 sm:block">
              <h1 className="truncate text-[15px] font-semibold tracking-[-0.01em]">
                {current?.label ?? "Espace agence"}
              </h1>
              <p className="truncate text-xs text-muted-foreground">
                Immobilière Carthage · Grand Tunis
              </p>
            </div>

            {/* Search */}
            <div className="relative ml-auto w-full max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                ref={searchRef}
                type="search"
                placeholder="Rechercher un lead, un bien…"
                aria-label="Rechercher"
                className="h-9 w-full rounded-lg border border-input bg-background/60 pl-9 pr-16 text-sm outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-ring focus:ring-[3px] focus:ring-ring/20"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:flex">
                <Command className="size-2.5" aria-hidden />K
              </kbd>
            </div>

            <InfoTip label="3 nouvelles notifications">
              <Button variant="ghost" size="icon" className="relative shrink-0" aria-label="Notifications (3 non lues)">
                <Bell />
                <span className="absolute right-2 top-2 size-2 rounded-full bg-destructive ring-2 ring-background" />
              </Button>
            </InfoTip>

            <ThemeToggle className="shrink-0" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="flex shrink-0 items-center gap-2 rounded-lg p-1 pr-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Menu du compte"
                >
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-primary/12 text-primary">AN</AvatarFallback>
                  </Avatar>
                  <ChevronsUpDown className="hidden size-3.5 text-muted-foreground sm:block" aria-hidden />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel>
                  <span className="block text-sm font-medium text-foreground">Amine Neji</span>
                  <span className="block text-xs font-normal">amine@demo-agence.tn</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/parametres">
                    <Settings />
                    Paramètres du compte
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin">
                    <Users />
                    Gérer l&apos;équipe
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive>
                  <LogOut />
                  Se déconnecter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main id="contenu" className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          {children}
        </main>
        </div>
      </div>
    </div>
  );
}
