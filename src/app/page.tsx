import { EditionView } from "@/components/edition-view";
import { SiteHeader } from "@/components/site-header";
import { getAdjacentEditions, getAllEditions, getLatestEdition } from "@/lib/editions";

export default async function HomePage() {
  const [editions, latest] = await Promise.all([getAllEditions(), getLatestEdition()]);
  const adjacent = await getAdjacentEditions(latest.slug);

  return (
    <>
      <SiteHeader editions={editions} currentSlug={latest.slug} />
      <EditionView edition={latest} previous={adjacent.previous} next={adjacent.next} />
    </>
  );
}
