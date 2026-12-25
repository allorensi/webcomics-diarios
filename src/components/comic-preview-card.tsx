import Link from "next/link";
import { comicHref, comicTeaser } from "@/lib/format";
import { TYPE_LABELS, type Comic } from "@/lib/types";

export function ComicPreviewCard({
  comic,
  editionSlug,
}: {
  comic: Comic;
  editionSlug: string;
}) {
  const href = comicHref(editionSlug, comic.id);
  const image = comic.images[0];
  const pill =
    comic.type === "sorpresa"
      ? "✦ Sorpresa del día"
      : comic.type === "estreno"
        ? "✦ Estreno hoy"
        : null;

  return (
    <Link href={href} className="editorial-card group flex h-full flex-col overflow-hidden">
      <div className={`ribbon ribbon-${comic.type} flex items-center justify-between px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em]`}>
        <span>{TYPE_LABELS[comic.type]}</span>
        <span>#{comic.number}</span>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <div className="overflow-hidden rounded-xl border border-rule bg-[#f4efe6]">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image.src}
              alt={image.alt}
              className="aspect-[4/3] h-auto w-full object-cover object-top"
            />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center bg-card-2 px-3 text-center text-sm text-muted">
              Ver la tira en su web original
            </div>
          )}
        </div>
        {pill ? <p className="amber-pill mt-3 w-fit">{pill}</p> : <div className="mt-3 h-[26px]" />}
        <h2 className="mt-2 font-display text-[1.35rem] leading-tight text-ink">{comic.title}</h2>
        <p className="mt-1 text-sm font-semibold text-accent">{comic.series}</p>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-soft">
          {comicTeaser(comic.analysis.miVision)}
        </p>
        <div className="dotted-rule mt-auto flex items-center justify-between gap-3 pt-3 text-sm">
          <span className="truncate text-muted">{comic.author}</span>
          <span className="shrink-0 font-semibold text-accent group-hover:text-accent-2">Leer ficha ↗</span>
        </div>
      </div>
    </Link>
  );
}
