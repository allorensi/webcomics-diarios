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
    <header className="border-b border-rule/80 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
              El kiosco de webcomics de Alex
            </p>
            <Link href="/" className="font-display text-3xl leading-none sm:text-[2.4rem]">
              Webcomics Diarios
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex gap-2 text-sm font-semibold">
              <Link
                href="/"
                className="rounded-full border border-rule bg-card px-3 py-1.5 text-ink-soft hover:border-accent hover:text-ink"
              >
                Hoy
              </Link>
              <Link
                href="/archivo"
                className="rounded-full border border-rule bg-card px-3 py-1.5 text-ink-soft hover:border-accent hover:text-ink"
              >
                Archivo
              </Link>
            </nav>
            <ThemeToggle />
          </div>
        </div>
        <EditionSwitcher
          editions={editions.map(({ slug, title, date, kind }) => ({ slug, title, date, kind }))}
          currentSlug={currentSlug}
        />
      </div>
    </header>
  );
}
