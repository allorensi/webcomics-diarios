import Link from "next/link";
import { ComicLightbox } from "./comic-lightbox";
import { ComicTags } from "./comic-tags";
import { FavoriteButton } from "./favorite-button";
import { comicHref } from "@/lib/format";
import { seriesRibbonClass, type Comic, type Edition } from "@/lib/types";

const ANALYSIS_BLOCKS = [
  { key: "sobreElWebcomic", label: "Sobre el webcomic", icon: "▣" },
  { key: "miVision", label: "Mi visión", icon: "◉" },
  { key: "loQueIntentaPlasmar", label: "Lo que intenta plasmar el autor", icon: "✎" },
  { key: "entreLineas", label: "Entre líneas", icon: "☰" },
  { key: "quePiensaLaGente", label: "Qué piensa la gente", icon: "❝" },
] as const;

export function ComicDetail({
  edition,
  comic,
  previous,
  next,
  backHref,
  backLabel,
}: {
  edition: Edition;
  comic: Comic;
  previous?: Comic;
  next?: Comic;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link
          href={backHref ?? `/edicion/${edition.slug}`}
          className="font-semibold text-accent hover:text-accent-2"
        >
          {backLabel ?? "← Volver a la edición"}
        </Link>
        <span className="text-muted">{edition.title}</span>
      </div>

      <header className="editorial-card overflow-hidden">
        <div
          className={`ribbon ${seriesRibbonClass(comic.seriesSlug)} flex items-center justify-between px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em]`}
        >
          <span>{comic.series}</span>
          <span>#{comic.number}</span>
        </div>
        <div className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ComicTags type={comic.type} tematica={comic.tematica} />
            <FavoriteButton
              comic={comic}
              editionSlug={edition.slug}
              editionDate={edition.date}
              variant="pill"
            />
          </div>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">{comic.title}</h1>
          {comic.titleEs ? <p className="text-lg text-ink-soft">{comic.titleEs}</p> : null}
          <p className="text-sm text-muted">
            <span className="font-semibold text-accent">{comic.series}</span>
            {` · ${comic.author}`}
            {comic.originalDate ? ` · ${comic.originalDate}` : ""}
          </p>
          {comic.warning ? (
            <p className="rounded-xl border border-rule bg-card-2 px-3 py-2 text-sm">{comic.warning}</p>
          ) : null}
        </div>
      </header>

      <section className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
        <div className="space-y-3">
          {comic.images.length > 0 ? (
            <ComicLightbox images={comic.images} title={`${comic.series}: ${comic.title}`} />
          ) : (
            <div className="editorial-card flex min-h-72 flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="font-display text-2xl">La tira está en su web original</p>
              <a
                href={comic.originalUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-accent px-4 py-2 font-semibold text-[#1a120c]"
              >
                Abrir el webcomic oficial
              </a>
            </div>
          )}
          <a
            href={comic.originalUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex text-sm font-semibold text-accent hover:text-accent-2"
          >
            Ver original ↗
          </a>
        </div>

        <aside className="editorial-card p-5 lg:sticky lg:top-5 lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto">
          <h2 className="font-display text-3xl">Traducción al castellano</h2>
          {comic.translation.intro ? (
            <p className="mt-3 text-sm leading-7 text-ink-soft">{comic.translation.intro}</p>
          ) : null}
          <ol className="mt-4 space-y-3">
            {comic.translation.lines.map((line, index) => (
              <li key={`${comic.id}-line-${index}`} className="rounded-2xl border border-rule bg-card-2 p-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                  {line.panel ?? `Línea ${index + 1}`}
                  {line.speaker ? ` · ${line.speaker}` : ""}
                </p>
                {line.original ? <p className="mt-1 text-sm italic text-muted">{line.original}</p> : null}
                <p className="mt-1 text-base leading-7">{line.text}</p>
              </li>
            ))}
          </ol>
          {comic.translation.altText ? (
            <aside className="mt-4 rounded-2xl border border-dashed border-accent/50 bg-card-2 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
                {comic.translation.altText.label ?? "Texto alternativo / Alt-text"}
              </p>
              {comic.translation.altText.original ? (
                <p className="mt-1 text-sm italic text-muted">{comic.translation.altText.original}</p>
              ) : null}
              <p className="mt-2 leading-7">{comic.translation.altText.text}</p>
            </aside>
          ) : null}
          {comic.translation.note ? (
            <aside className="mt-4 rounded-2xl border border-rule bg-card-2 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Nota de traducción</p>
              <p className="mt-2 leading-7">{comic.translation.note}</p>
            </aside>
          ) : null}
        </aside>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-3xl">Análisis y comentarios</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {ANALYSIS_BLOCKS.map((block, index) => (
            <article
              key={block.key}
              className={`editorial-card p-5 ${index === ANALYSIS_BLOCKS.length - 1 ? "md:col-span-2" : ""}`}
            >
              <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                <span aria-hidden>{block.icon}</span>
                {block.label}
              </h3>
              <p className="mt-3 text-base leading-8 text-ink-soft">{comic.analysis[block.key]}</p>
            </article>
          ))}
        </div>
        {comic.surpriseNote ? <p className="text-sm italic text-muted">{comic.surpriseNote}</p> : null}
      </section>

      {previous || next ? (
        <nav className="flex flex-wrap justify-between gap-3" aria-label="Webcomics anterior y siguiente">
          {previous ? (
            <Link
              href={comicHref(edition.slug, previous.id)}
              className="rounded-full border border-rule bg-card px-4 py-2 text-sm font-semibold hover:border-accent"
            >
              ← {previous.series}: {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={comicHref(edition.slug, next.id)}
              className="rounded-full border border-rule bg-card px-4 py-2 text-sm font-semibold hover:border-accent"
            >
              {next.series}: {next.title} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </main>
  );
}
