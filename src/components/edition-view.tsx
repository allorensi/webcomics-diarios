import Link from "next/link";
import { ComicPreviewCard } from "./comic-preview-card";
import { EditionBreakdown, hasEditionBreakdown } from "./edition-breakdown";
import { FeaturedComicCard } from "./featured-comic-card";
import { formatEditionDate } from "@/lib/editions";
import type { Comic, Edition } from "@/lib/types";

const DESKTOP_ROW_SIZE = 5;

function chunkComics(comics: Comic[], size: number): Comic[][] {
  const rows: Comic[][] = [];
  for (let index = 0; index < comics.length; index += size) {
    rows.push(comics.slice(index, index + size));
  }
  return rows;
}

export function EditionView({
  edition,
  previous,
  next,
}: {
  edition: Edition;
  previous?: Edition;
  next?: Edition;
}) {
  const featuredComics = edition.comics.filter((comic) => comic.destacado);
  const gridComics = edition.comics.filter((comic) => !comic.destacado);
  const desktopRows = chunkComics(gridComics, DESKTOP_ROW_SIZE);

  return (
    <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 sm:px-6">
      <section className="flex flex-col gap-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">
          {edition.kind === "especial" ? "Edición especial" : "Edición diaria"} · {edition.slug}
        </p>
        <h1 className="font-display text-3xl leading-tight first-letter:uppercase sm:text-4xl">
          {formatEditionDate(edition.date)}
        </h1>
        {hasEditionBreakdown(edition.comics) ? (
          <EditionBreakdown editionSlug={edition.slug} comics={edition.comics} />
        ) : (
          <p className="max-w-3xl text-base leading-7 text-ink-soft">{edition.summary}</p>
        )}
      </section>

      {featuredComics.length > 0 ? (
        <section aria-label="Webcomic principal" className="space-y-4">
          {featuredComics.map((comic) => (
            <FeaturedComicCard
              key={comic.id}
              comic={comic}
              editionSlug={edition.slug}
              editionDate={edition.date}
            />
          ))}
        </section>
      ) : null}

      <section aria-label="Webcomics de esta edición">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
          {gridComics.map((comic) => (
            <ComicPreviewCard
              key={comic.id}
              comic={comic}
              editionSlug={edition.slug}
              editionDate={edition.date}
            />
          ))}
        </div>

        <div className="hidden lg:flex lg:flex-col lg:gap-4">
          {desktopRows.map((row, rowIndex) => (
            <div key={`row-${rowIndex}`} className="comic-edition-row">
              {row.map((comic) => (
                <div key={comic.id} className="comic-edition-item">
                  <ComicPreviewCard
                    comic={comic}
                    editionSlug={edition.slug}
                    editionDate={edition.date}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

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
