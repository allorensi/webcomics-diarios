import { Suspense } from "react";
import { FavoriteComicDetail } from "@/components/favorite-comic-detail";
import { SiteHeader } from "@/components/site-header";
import { getAllEditions } from "@/lib/editions";

export const metadata = {
  title: "Favorito",
  description: "Ficha completa de un webcomic guardado en favoritos.",
};

export default async function FavoriteComicPage() {
  const editions = await getAllEditions();

  return (
    <>
      <SiteHeader editions={editions} />
      <Suspense
        fallback={
          <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
            <p className="text-muted">Cargando favorito…</p>
          </main>
        }
      >
        <FavoriteComicDetail />
      </Suspense>
    </>
  );
}
