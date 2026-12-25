import { ComicLightbox } from "./comic-lightbox";
import { TypeBadge } from "./type-badge";
import type { Comic } from "@/lib/types";

const ANALYSIS_BLOCKS = [
  { key: "sobreElWebcomic", label: "Sobre el webcomic", icon: "▣" },
  { key: "miVision", label: "Mi visión", icon: "◉" },
  { key: "loQueIntentaPlasmar", label: "Lo que intenta plasmar el autor", icon: "✎" },
  { key: "entreLineas", label: "Entre líneas", icon: "☰" },
  { key: "quePiensaLaGente", label: "Qué piensa la gente", icon: "❝" },
] as const;

export function ComicCard({ comic }: { comic: Comic }) {
  return (
    <article id={comic.id} className="scroll-mt-28 comic-frame p-4 sm:p-6">
      <header className="mb-4 flex flex-col gap-3 border-b-2 border-rule pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="panel-rule bg-ink px-2 py-0.5 text-xs font-bold text-paper">
            {String(comic.number).padStart(2, "0")}
          </span>
          <span className="panel-rule bg-paper-2 px-2 py-0.5 text-xs font-bold uppercase tracking-wide">
            {comic.series}
          </span>
          <TypeBadge type={comic.type} />
        </div>
        <div>
          <h2 className="font-display text-3xl leading-tight">{comic.title}</h2>
          {comic.titleEs ? <p className="text-muted">{comic.titleEs}</p> : null}
          <p className="mt-1 text-sm">
            {comic.author}
            {comic.originalDate ? ` · ${comic.originalDate}` : ""}
          </p>
        </div>
        <a
          href={comic.originalUrl}
          target="_blank"
          rel="noreferrer"
          className="w-fit text-sm font-semibold underline decoration-2 underline-offset-4"
        >
          Ver la página original
        </a>
        {comic.warning ? (
          <p className="panel-rule bg-paper-2 px-3 py-2 text-sm">{comic.warning}</p>
        ) : null}
      </header>

      {comic.images.length > 0 ? (
        <ComicLightbox images={comic.images} title={`${comic.series}: ${comic.title}`} />
      ) : (
        <div className="comic-frame flex min-h-56 flex-col items-center justify-center gap-3 bg-paper-2 p-6 text-center">
          <p className="font-display text-2xl">La tira está en su web original</p>
          <a
            href={comic.originalUrl}
            target="_blank"
            rel="noreferrer"
            className="panel-rule bg-ink px-4 py-2 font-semibold text-paper"
          >
            Abrir el webcomic oficial
          </a>
        </div>
      )}

      <details className="mt-5 panel-rule bg-paper-2 p-4" open>
        <summary className="cursor-pointer font-display text-2xl">Traducción al castellano</summary>
        <div className="mt-4 space-y-3">
          {comic.translation.intro ? (
            <p className="font-serif text-base leading-7 text-ink-soft">{comic.translation.intro}</p>
          ) : null}
          <ol className="space-y-3">
            {comic.translation.lines.map((line, index) => (
              <li key={`${comic.id}-line-${index}`} className="panel-rule bg-card p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">
                  {line.panel ?? `Línea ${index + 1}`}
                  {line.speaker ? ` · ${line.speaker}` : ""}
                </p>
                {line.original ? (
                  <p className="mt-1 text-sm italic text-muted">{line.original}</p>
                ) : null}
                <p className="mt-1 font-serif text-lg leading-8">{line.text}</p>
              </li>
            ))}
          </ol>
          {comic.translation.altText ? (
            <aside className="border-2 border-dashed border-rule bg-card p-4">
              <p className="text-xs font-bold uppercase tracking-wide">
                {comic.translation.altText.label ?? "Texto alternativo / Alt-text"}
              </p>
              {comic.translation.altText.original ? (
                <p className="mt-1 text-sm italic text-muted">{comic.translation.altText.original}</p>
              ) : null}
              <p className="mt-2 font-serif text-lg leading-8">{comic.translation.altText.text}</p>
            </aside>
          ) : null}
          {comic.translation.note ? (
            <aside className="panel-rule bg-card p-4">
              <p className="text-xs font-bold uppercase tracking-wide">Nota de traducción</p>
              <p className="mt-2 font-serif leading-7">{comic.translation.note}</p>
            </aside>
          ) : null}
        </div>
      </details>

      <details className="mt-4 panel-rule bg-paper-2 p-4" open>
        <summary className="cursor-pointer font-display text-2xl">Análisis y comentarios</summary>
        <div className="mt-4 grid gap-3">
          {ANALYSIS_BLOCKS.map((block) => (
            <section key={block.key} className="panel-rule bg-card p-4">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                <span aria-hidden>{block.icon}</span>
                {block.label}
              </h3>
              <p className="mt-2 font-serif text-base leading-7">{comic.analysis[block.key]}</p>
            </section>
          ))}
        </div>
      </details>

      {comic.surpriseNote ? (
        <p className="mt-4 text-sm italic text-muted">{comic.surpriseNote}</p>
      ) : null}
    </article>
  );
}
