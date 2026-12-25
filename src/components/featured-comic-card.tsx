import Link from "next/link";
import { ComicTags } from "./comic-tags";
import { FavoriteButton } from "./favorite-button";
import { comicHref, comicTeaser } from "@/lib/format";
import type { Comic } from "@/lib/types";

export function FeaturedComicCard({
  comic,
  editionSlug,
  editionDate,
}: {
  comic: Comic;
  editionSlug: string;
  editionDate: string;
}) {
  const target = comicHref(editionSlug, comic.id);
  const image = comic.images[0];
  const description = comic.resumenCard ?? comicTeaser(comic.analysis.miVision);

  return (
    <article className="featured-comic-card editorial-card overflow-hidden">
      <div className="featured-comic-ribbon ribbon flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] sm:px-4">
        <span className="min-w-0 truncate" title={comic.series}>
          {comic.series}
        </span>
        <span className="featured-comic-pill amber-pill shrink-0 normal-case tracking-[0.04em]">
          ★ Webcomic principal
        </span>
      </div>

      <div className="featured-comic-body flex min-w-0 flex-col lg:flex-row lg:items-stretch">
        <Link
          href={target}
          className="featured-comic-media flex min-w-0 items-center justify-center lg:w-[60%]"
        >
          {image ? (
            <span className="featured-comic-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.src}
                alt={image.alt}
                className="featured-comic-image"
              />
            </span>
          ) : (
            <div className="flex min-h-28 w-full items-center justify-center px-4 py-6 text-center text-sm text-muted">
              Ver la tira en su web original
            </div>
          )}
        </Link>

        <div className="featured-comic-copy flex min-w-0 flex-col gap-2 p-3 sm:gap-2.5 sm:p-3.5 lg:w-[40%] lg:justify-center lg:gap-2 lg:px-4 lg:py-3">
          <ComicTags type={comic.type} tematica={comic.tematica} />
          <Link href={target} className="block min-w-0">
            <h2 className="font-display text-[1.35rem] leading-tight text-ink sm:text-2xl lg:text-[1.4rem]">
              {comic.title}
            </h2>
          </Link>
          <p className="featured-comic-teaser line-clamp-3 text-sm leading-6 text-ink-soft">
            {description}
          </p>
          <div className="dotted-rule mt-auto flex min-w-0 flex-wrap items-center justify-between gap-2 pt-2 text-sm lg:mt-1">
            <span className="min-w-0 truncate text-muted">{comic.author}</span>
            <div className="flex shrink-0 items-center gap-2">
              <FavoriteButton comic={comic} editionSlug={editionSlug} editionDate={editionDate} />
              <Link
                href={target}
                className="rounded-full bg-accent px-3 py-1.5 font-semibold text-[#1a120c] hover:bg-accent-2"
              >
                Leer ficha ↗
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
