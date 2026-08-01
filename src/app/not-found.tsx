import Link from "next/link";
import { ArrowLeft, LayoutGrid } from "lucide-react";

import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-5xl items-center px-5 sm:px-8">
          <Link href="/" className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Logo />
            <span className="sr-only">Estate Growth System</span>
          </Link>
        </div>
      </header>

      <main
        id="contenu"
        className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-5 py-20 text-center"
      >
        <p className="tnum text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Erreur 404
        </p>
        <h1 className="mt-4 text-balance text-3xl leading-tight tracking-[-0.03em] sm:text-4xl">
          Cette page n&apos;existe pas
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
          Le lien est peut-être obsolète, ou la page a été déplacée. Vos leads, eux, sont bien là
          où vous les avez laissés.
        </p>

        <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/">
              <ArrowLeft />
              Retour à l&apos;accueil
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/dashboard">
              <LayoutGrid />
              Ouvrir la plateforme
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
