import { notFound } from "next/navigation";
import { ComicDetail } from "@/components/comic-detail";
import { SiteHeader } from "@/components/site-header";
import { getAdjacentComics, getAllEditions, getComic } from "@/lib/editions";

export async function generateStaticParams() {
  const editions = await getAllEditions();
  return editions.flatMap((edition) =>
    edition.comics.map((comic) => ({
      slug: edition.slug,
      comicSlug: comic.id,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; comicSlug: string }>;
}) {
  const { slug, comicSlug } = await params;
  const result = await getComic(slug, comicSlug);
  if (!result) {
    return { title: "Webcomic no encontrado" };
  }
  return {
    title: `${result.comic.series}: ${result.comic.title}`,
    description: result.comic.analysis.miVision,
  };
}

export default async function ComicPage({
  params,
}: {
  params: Promise<{ slug: string; comicSlug: string }>;
}) {
  const { slug, comicSlug } = await params;
  const [editions, result] = await Promise.all([getAllEditions(), getComic(slug, comicSlug)]);

  if (!result) {
    notFound();
  }

  const adjacent = getAdjacentComics(result.edition, comicSlug);

  return (
    <>
      <SiteHeader editions={editions} currentSlug={result.edition.slug} />
      <ComicDetail
        edition={result.edition}
        comic={result.comic}
        previous={adjacent.previous}
        next={adjacent.next}
      />
    </>
  );
}
