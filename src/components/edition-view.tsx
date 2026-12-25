import Link from "next/link";
import { ComicCard } from "./comic-card";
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
    <div className="mx-auto grid min-w-0 max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="min-w-0 lg:sticky lg:top-4 lg:self-start">
        <nav className="comic-frame min-w-0 overflow-hidden p-3" aria-label="Cómics de esta edición">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">En esta edición</p>
          <ol className="flex min-w-0 gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {edition.comics.map((comic) => (
              <li key={comic.id} className="shrink-0">
                <a
                  href={`#${comic.id}`}
                  className="panel-rule block bg-paper-2 px-2 py-1.5 text-sm hover:bg-card"
                >
                  <span className="font-bold">{comic.number}.</span> {comic.series}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>

      <div className="min-w-0 space-y-6">
        <section className="comic-frame p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">
            {edition.kind === "especial" ? "Edición especial" : "Edición diaria"} · {edition.slug}
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight">{edition.title}</h1>
          <p className="mt-2 text-muted first-letter:uppercase">{formatEditionDate(edition.date)}</p>
          <p className="mt-4 font-serif text-lg leading-8">{edition.summary}</p>
          {edition.intro ? <p className="mt-3 font-serif leading-7">{edition.intro}</p> : null}
          {edition.checkedAt ? <p className="mt-3 text-sm text-muted">{edition.checkedAt}</p> : null}
        </section>

        <FavoritesBar counts={seriesCounts} />

        {edition.favoritesStatus ? (
          <section className="comic-frame overflow-x-auto p-4">
            <h2 className="mb-3 font-display text-2xl">Estado de tus favoritos hoy</h2>
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead>
                <tr className="border-b-2 border-rule">
                  <th className="py-2 pr-3">Serie</th>
                  <th className="py-2 pr-3">Hoy</th>
                  <th className="py-2">Última publicación</th>
                </tr>
              </thead>
              <tbody>
                {edition.favoritesStatus.map((row) => (
                  <tr key={row.series} className="border-b border-rule/30">
                    <td className="py-2 pr-3 font-semibold">{row.series}</td>
                    <td className="py-2 pr-3">{row.publishedToday ? "Publicó hoy" : "No publicó"}</td>
                    <td className="py-2">{row.lastPublication}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}

        {edition.comics.map((comic) => (
          <ComicCard key={comic.id} comic={comic} />
        ))}

        <nav className="flex flex-wrap justify-between gap-3" aria-label="Ediciones anterior y siguiente">
          {previous ? (
            <Link href={`/edicion/${previous.slug}`} className="panel-rule bg-card px-4 py-2 font-semibold">
              ← Edición anterior · {previous.slug}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/edicion/${next.slug}`} className="panel-rule bg-card px-4 py-2 font-semibold">
              Edición siguiente · {next.slug} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>
    </div>
  );
}
