import Link from "next/link";
import { ComicTags } from "./comic-tags";
import { FavoriteButton } from "./favorite-button";
import { comicHref, comicTeaser } from "@/lib/format";
import { seriesRibbonClass, type Comic } from "@/lib/types";

export function ComicPreviewCard({
  comic,
  editionSlug,
  editionDate,
  href,
}: {
  comic: Comic;
  editionSlug: string;
  editionDate: string;
  href?: string;
}) {
  const target = href ?? comicHref(editionSlug, comic.id);
  const image = comic.images[0];

  return (
    <article className="editorial-card group flex h-full flex-col overflow-hidden">
      <div
        className={`ribbon ${seriesRibbonClass(comic.seriesSlug)} flex items-center justify-between gap-2 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em]`}
      >
        <span className="min-w-0 truncate" title={comic.series}>
          {comic.series}
        </span>
        <span className="shrink-0">#{comic.number}</span>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <Link href={target} className="block overflow-hidden rounded-xl border border-rule bg-[#f4efe6]">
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
        </Link>
        <div className="mt-3">
          <ComicTags type={comic.type} tematica={comic.tematica} />
        </div>
        <Link href={target} className="mt-2 block">
          <h2 className="font-display text-[1.35rem] leading-tight text-ink">{comic.title}</h2>
        </Link>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-soft">
          {comicTeaser(comic.analysis.miVision)}
        </p>
        <div className="dotted-rule mt-auto flex items-center justify-between gap-3 pt-3 text-sm">
          <span className="truncate text-muted">{comic.author}</span>
          <div className="flex shrink-0 items-center gap-2">
            <FavoriteButton comic={comic} editionSlug={editionSlug} editionDate={editionDate} />
            <Link href={target} className="font-semibold text-accent group-hover:text-accent-2">
              Leer ficha ↗
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
