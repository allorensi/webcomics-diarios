"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ComicDetail } from "./comic-detail";
import { useFavorites } from "@/lib/favorites";
import type { Edition } from "@/lib/types";

export function FavoriteComicDetail() {
  const params = useParams<{ key: string }>();
  const { getFavorite, ready } = useFavorites();
  const key = decodeURIComponent(params.key ?? "");
  const favorite = getFavorite(key);

  if (!ready) {
    return (
      <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <p className="text-muted">Cargando favorito…</p>
      </main>
    );
  }

  if (!favorite) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-start gap-4 px-6 py-16">
        <h1 className="font-display text-4xl">Este favorito no está guardado</h1>
        <p className="leading-7 text-ink-soft">
          Puede que se haya quitado de favoritos o que el enlace esté incompleto.
        </p>
        <Link href="/favoritos" className="rounded-full bg-accent px-4 py-2 font-semibold text-[#1a120c]">
          Volver a favoritos
        </Link>
      </main>
    );
  }

  const edition: Edition = {
    slug: favorite.editionSlug,
    date: favorite.editionDate,
    kind: "diaria",
    title: `Favorito · ${favorite.serie}`,
    summary: favorite.resumen_card,
    comics: [favorite.comic],
  };

  return (
    <ComicDetail
      edition={edition}
      comic={favorite.comic}
      backHref="/favoritos"
      backLabel="← Volver a favoritos"
    />
  );
}
