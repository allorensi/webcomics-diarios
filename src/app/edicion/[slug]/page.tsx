import { notFound } from "next/navigation";
import { EditionView } from "@/components/edition-view";
import { SiteHeader } from "@/components/site-header";
import {
  getAdjacentEditions,
  getAllEditions,
  getEdition,
  getSeriesCounts,
} from "@/lib/editions";

export async function generateStaticParams() {
  const editions = await getAllEditions();
  return editions.map((edition) => ({ slug: edition.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const edition = await getEdition(slug);
  if (!edition) {
    return { title: "Edición no encontrada" };
  }
  return {
    title: edition.title,
    description: edition.summary,
  };
}

export default async function EditionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [editions, edition, seriesCounts] = await Promise.all([
    getAllEditions(),
    getEdition(slug),
    getSeriesCounts(),
  ]);

  if (!edition) {
    notFound();
  }

  const adjacent = await getAdjacentEditions(slug);

  return (
    <>
      <SiteHeader editions={editions} currentSlug={edition.slug} />
      <EditionView
        edition={edition}
        previous={adjacent.previous}
        next={adjacent.next}
        seriesCounts={seriesCounts}
      />
    </>
  );
}
