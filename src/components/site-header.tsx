import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";
import { EditionSwitcher } from "./edition-switcher";
import type { Edition } from "@/lib/types";

export function SiteHeader({
  editions,
  currentSlug,
}: {
  editions: Edition[];
  currentSlug?: string;
}) {
  return (
    <header className="border-b-[3px] border-rule bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-muted">
              El kiosco de webcomics de Alex
            </p>
            <Link href="/" className="font-display text-3xl leading-none sm:text-4xl">
              Webcomics Diarios
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex gap-2 text-sm font-semibold">
              <Link href="/" className="panel-rule bg-card px-3 py-1.5 hover:bg-paper-2">
                Hoy
              </Link>
              <Link href="/archivo" className="panel-rule bg-card px-3 py-1.5 hover:bg-paper-2">
                Archivo
              </Link>
            </nav>
            <ThemeToggle />
          </div>
        </div>
        <EditionSwitcher
          editions={editions.map(({ slug, title }) => ({ slug, title }))}
          currentSlug={currentSlug}
        />
      </div>
    </header>
  );
}
