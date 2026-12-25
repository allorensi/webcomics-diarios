import Link from "next/link";
import { ComicPreviewCard } from "./comic-preview-card";
import { FavoritesBar } from "./favorites-bar";
import { formatEditionDate } from "@/lib/editions";
import type { Edition } from "@/lib/types";

export function EditionView({
  edition,
  previous,
  next,
  seriesCounts,
}: {
  edition: Edition;
  previous?: Edition;
  next?: Edition;
  seriesCounts: Record<string, number>;
}) {
  return (
    <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
      <section className="flex flex-col gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
          {edition.kind === "especial" ? "Edición especial" : "Edición diaria"} · {edition.slug}
        </p>
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">{edition.title}</h1>
        <p className="text-muted first-letter:uppercase">{formatEditionDate(edition.date)}</p>
        <p className="max-w-3xl text-base leading-7 text-ink-soft">{edition.summary}</p>
      </section>

      <section
        aria-label="Webcomics de esta edición"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      >
        {edition.comics.map((comic) => (
          <ComicPreviewCard key={comic.id} comic={comic} editionSlug={edition.slug} />
        ))}
      </section>

      <FavoritesBar counts={seriesCounts} />

      {edition.favoritesStatus ? (
        <section className="editorial-card overflow-x-auto p-4">
          <h2 className="mb-3 font-display text-2xl">Estado de tus favoritos hoy</h2>
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead>
              <tr className="border-b border-rule text-muted">
                <th className="py-2 pr-3 font-semibold">Serie</th>
                <th className="py-2 pr-3 font-semibold">Hoy</th>
                <th className="py-2 font-semibold">Última publicación</th>
              </tr>
            </thead>
            <tbody>
              {edition.favoritesStatus.map((row) => (
                <tr key={row.series} className="border-b border-rule/60">
                  <td className="py-2 pr-3 font-semibold">{row.series}</td>
                  <td className="py-2 pr-3">{row.publishedToday ? "Publicó hoy" : "No publicó"}</td>
                  <td className="py-2 text-ink-soft">{row.lastPublication}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      <nav className="flex flex-wrap justify-between gap-3" aria-label="Ediciones anterior y siguiente">
        {previous ? (
          <Link
            href={`/edicion/${previous.slug}`}
            className="rounded-full border border-rule bg-card px-4 py-2 text-sm font-semibold hover:border-accent"
          >
            ← Edición anterior · {previous.slug}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/edicion/${next.slug}`}
            className="rounded-full border border-rule bg-card px-4 py-2 text-sm font-semibold hover:border-accent"
          >
            Edición siguiente · {next.slug} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </main>
  );
}
