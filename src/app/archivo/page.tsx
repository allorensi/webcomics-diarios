import { ArchiveBrowser } from "@/components/archive-browser";
import { SiteHeader } from "@/components/site-header";
import { getAllComics, getAllEditions } from "@/lib/editions";

export const metadata = {
  title: "Archivo",
  description: "Todas las ediciones y webcomics publicados en el kiosco de Alex.",
};

export default async function ArchivePage() {
  const [editions, comics] = await Promise.all([getAllEditions(), getAllComics()]);

  return (
    <>
      <SiteHeader editions={editions} />
      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
        <section>
          <h1 className="font-display text-4xl sm:text-5xl">Archivo del kiosco</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-ink-soft">
            Recorre las ediciones de los últimos 7 días y filtra los webcomics por serie,
            tipo o temática: Estreno, Archivo, Sorpresa o Especial.
          </p>
        </section>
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
