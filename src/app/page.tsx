import { EditionView } from "@/components/edition-view";
import { SiteHeader } from "@/components/site-header";
import { getAdjacentEditions, getAllEditions, getLatestEdition, getSeriesCounts } from "@/lib/editions";

export default async function HomePage() {
  const [editions, latest, seriesCounts] = await Promise.all([
    getAllEditions(),
    getLatestEdition(),
    getSeriesCounts(),
  ]);
  const adjacent = await getAdjacentEditions(latest.slug);

  return (
    <>
      <SiteHeader editions={editions} currentSlug={latest.slug} />
      <EditionView
        edition={latest}
        previous={adjacent.previous}
        next={adjacent.next}
        seriesCounts={seriesCounts}
      />
    </>
  );
}
