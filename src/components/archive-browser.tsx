"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { TypeBadge } from "./type-badge";
import { COMIC_TYPES, TYPE_LABELS, type ComicType } from "@/lib/types";
import type { ArchivedComic } from "@/lib/editions";
import type { Edition } from "@/lib/types";

export function ArchiveBrowser({
  editions,
  comics,
}: {
  editions: Pick<Edition, "slug" | "title" | "date" | "kind" | "summary" | "comics">[];
  comics: ArchivedComic[];
}) {
  const seriesOptions = useMemo(
    () => Array.from(new Set(comics.map((comic) => comic.series))).sort((a, b) => a.localeCompare(b, "es")),
    [comics],
  );
  const [query, setQuery] = useState("");
  const [series, setSeries] = useState("todas");
  const [type, setType] = useState<"todos" | ComicType>("todos");

  const filtered = comics.filter((comic) => {
    const haystack = `${comic.series} ${comic.title} ${comic.titleEs ?? ""} ${comic.author}`.toLowerCase();
    const matchesQuery = haystack.includes(query.trim().toLowerCase());
    const matchesSeries = series === "todas" || comic.series === series;
    const matchesType = type === "todos" || comic.type === type;
    return matchesQuery && matchesSeries && matchesType;
  });

  return (
    <div className="space-y-8">
      <section className="comic-frame p-4 sm:p-5">
        <h2 className="font-display text-2xl">Buscar en el kiosco</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Texto
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Título, serie o autor"
              className="panel-rule bg-card px-3 py-2 font-normal"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Serie
            <select
              value={series}
              onChange={(event) => setSeries(event.target.value)}
              className="panel-rule bg-card px-3 py-2 font-normal"
            >
              <option value="todas">Todas las series</option>
              {seriesOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Tipo
            <select
              value={type}
              onChange={(event) => setType(event.target.value as "todos" | ComicType)}
              className="panel-rule bg-card px-3 py-2 font-normal"
            >
              <option value="todos">Todos los tipos</option>
              {COMIC_TYPES.map((comicType) => (
                <option key={comicType} value={comicType}>
                  {TYPE_LABELS[comicType]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-3 text-sm text-muted">
          {filtered.length === 1
            ? "1 webcomic coincide con el filtro."
            : `${filtered.length} webcomics coinciden con el filtro.`}
        </p>
      </section>

      <section>
        <h2 className="mb-3 font-display text-2xl">Ediciones</h2>
        <ol className="grid gap-3">
          {editions.map((edition) => (
            <li key={edition.slug}>
              <Link href={`/edicion/${edition.slug}`} className="comic-frame block p-4 hover:bg-paper-2">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">
                  {edition.kind === "especial" ? "Especial" : "Diaria"} · {edition.date}
                </p>
                <h3 className="font-display text-2xl">{edition.title}</h3>
                <p className="mt-1 text-sm text-muted">{edition.comics.length} webcomics</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-3 font-display text-2xl">Webcomics publicados</h2>
        <ul className="grid gap-3">
          {filtered.map((comic) => (
            <li key={`${comic.editionSlug}-${comic.id}`} className="comic-frame p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="panel-rule bg-paper-2 px-2 py-0.5 text-xs font-bold">{comic.series}</span>
                <TypeBadge type={comic.type} />
              </div>
              <h3 className="mt-2 font-display text-xl">{comic.title}</h3>
              <p className="text-sm text-muted">
                {comic.author} · {comic.editionTitle}
              </p>
              <Link
                href={`/edicion/${comic.editionSlug}#${comic.id}`}
                className="mt-2 inline-block text-sm font-semibold underline"
              >
                Leer en su edición
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
