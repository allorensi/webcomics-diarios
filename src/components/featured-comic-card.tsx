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
      <div className="featured-comic-ribbon ribbon flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em]">
        <span className="min-w-0 truncate" title={comic.series}>
          {comic.series}
        </span>
        <span className="featured-comic-pill amber-pill shrink-0 normal-case tracking-[0.04em]">
          ★ Webcomic principal
        </span>
      </div>

      <Link href={target} className="featured-comic-media block bg-[#f4efe6]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.src}
            alt={image.alt}
            className="featured-comic-image mx-auto h-auto w-full object-contain"
          />
        ) : (
          <div className="flex min-h-48 items-center justify-center px-4 py-10 text-center text-sm text-muted">
            Ver la tira en su web original
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
        <ComicTags type={comic.type} tematica={comic.tematica} />
        <Link href={target} className="block min-w-0">
          <h2 className="font-display text-2xl leading-tight text-ink sm:text-3xl">{comic.title}</h2>
          {comic.titleEs ? <p className="mt-1 text-base text-ink-soft">{comic.titleEs}</p> : null}
        </Link>
        <p className="max-w-4xl text-sm leading-7 text-ink-soft sm:text-base">{description}</p>
        <div className="dotted-rule flex min-w-0 flex-wrap items-center justify-between gap-3 pt-3 text-sm">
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
    </article>
  );
}
