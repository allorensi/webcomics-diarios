import { ArchiveBrowser } from "@/components/archive-browser";
import { FavoritesBar } from "@/components/favorites-bar";
import { SiteHeader } from "@/components/site-header";
import { getAllComics, getAllEditions, getSeriesCounts } from "@/lib/editions";

export const metadata = {
  title: "Archivo",
  description: "Todas las ediciones y webcomics publicados en el kiosco de Alex.",
};

export default async function ArchivePage() {
  const [editions, comics, seriesCounts] = await Promise.all([
    getAllEditions(),
    getAllComics(),
    getSeriesCounts(),
  ]);

  return (
    <>
      <SiteHeader editions={editions} />
      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
        <section>
          <h1 className="font-display text-4xl sm:text-5xl">Archivo del kiosco</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-ink-soft">
            Recorre las ediciones por fecha y filtra los webcomics por serie o por tipo:
            Estreno, Archivo, Sorpresa o Especial.
          </p>
        </section>
        <FavoritesBar counts={seriesCounts} />
        <ArchiveBrowser
          editions={editions.map((edition) => ({
            slug: edition.slug,
            title: edition.title,
            date: edition.date,
            kind: edition.kind,
            summary: edition.summary,
            comics: edition.comics,
          }))}
          comics={comics}
        />
      </main>
    </>
  );
}
