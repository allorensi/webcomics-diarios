import { FavoritesBrowser } from "@/components/favorites-browser";
import { SiteHeader } from "@/components/site-header";
import { getAllEditions } from "@/lib/editions";

export const metadata = {
  title: "Favoritos",
  description: "Webcomics guardados de forma permanente en el kiosco de Alex.",
};

export default async function FavoritesPage() {
  const editions = await getAllEditions();

  return (
    <>
      <SiteHeader editions={editions} />
      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
        <section>
          <h1 className="font-display text-4xl sm:text-5xl">Favoritos</h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-ink-soft">
            Los webcomics que guardas aquí se quedan para siempre, con su imagen,
            traducción y análisis, y se sincronizan entre el ordenador y el móvil
            aunque la edición diaria salga de la ventana de 7 días.
          </p>
        </section>
        <FavoritesBrowser />
      </main>
    </>
  );
}
