import Link from "next/link";
import { ComicTags } from "./comic-tags";
import { FavoriteButton } from "./favorite-button";
import { comicHref, comicTeaser } from "@/lib/format";
import type { Comic } from "@/lib/types";

export function ComicPosterCard({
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
  const teaser = comicTeaser(comic.analysis.miVision);

  return (
    <article className="comic-poster-card">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image.src} alt={image.alt} className="comic-poster-image" />
      ) : (
        <div className="comic-poster-fallback">Ver la tira en su web original</div>
      )}
      <div className="comic-poster-scrim" aria-hidden="true" />
      <Link
        href={target}
        className="comic-poster-hit"
        aria-label={`Leer ficha: ${comic.series}, ${comic.title}`}
      >
        <span className="sr-only">
          {comic.series} #{comic.number}. {comic.title}. {teaser}
        </span>
      </Link>
      <div className="comic-poster-overlay">
        <div className="comic-poster-copy">
          <p className="comic-poster-meta">
            <span>{comic.series}</span>
            <span aria-hidden="true">·</span>
            <span>#{comic.number}</span>
          </p>
          <h2 className="comic-poster-title">{comic.title}</h2>
          <ComicTags type={comic.type} tematica={comic.tematica} tone="poster" />
          <p className="comic-poster-teaser">{teaser}</p>
          <div className="comic-poster-actions">
            <Link href={target} className="comic-poster-cta">
              Leer ficha
            </Link>
            <FavoriteButton
              comic={comic}
              editionSlug={editionSlug}
              editionDate={editionDate}
              variant="poster"
            />
            <span className="comic-poster-author">{comic.author}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
