"use client";

import { useRef, useState } from "react";
import { ComicPreviewCard } from "./comic-preview-card";
import { favoriteHref } from "@/lib/format";
import { useFavorites } from "@/lib/favorites";

export function FavoritesBrowser() {
  const { favorites, ready, exportJson, importJson } = useFavorites();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  function downloadExport() {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "webcomics-diarios-favoritos.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function onImportFile(file: File) {
    const raw = await file.text();
    const result = await importJson(raw);
    setMessage(result.ok ? `Se importaron ${result.count} favoritos.` : result.error);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {ready
            ? favorites.length === 1
              ? "1 webcomic guardado. Se sincroniza entre dispositivos y se conserva aunque la edición diaria se archive."
              : `${favorites.length} webcomics guardados. Se sincronizan entre dispositivos y se conservan aunque la edición diaria se archive.`
            : "Cargando favoritos…"}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            onClick={downloadExport}
            className="rounded-full border border-rule bg-card px-3 py-1.5 font-semibold text-ink-soft hover:border-accent hover:text-ink"
          >
            Exportar JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-full border border-rule bg-card px-3 py-1.5 font-semibold text-ink-soft hover:border-accent hover:text-ink"
          >
            Importar JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void onImportFile(file);
              event.target.value = "";
            }}
          />
        </div>
      </div>
      {message ? <p className="text-sm text-accent">{message}</p> : null}

      {!ready ? null : favorites.length === 0 ? (
        <section className="editorial-card p-6">
          <h2 className="font-display text-3xl">Aún no hay favoritos</h2>
          <p className="mt-3 max-w-2xl leading-7 text-ink-soft">
            Pulsa el corazón en cualquier ficha o en la página de un webcomic para
            guardarlo aquí. Cada favorito conserva su imagen, la traducción y el
            análisis completo, se sincroniza entre dispositivos y sigue disponible
            aunque la edición diaria salga de la ventana de 7 días.
          </p>
        </section>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {favorites.map((item) => (
            <li key={item.key}>
              <ComicPreviewCard
                comic={item.comic}
                editionSlug={item.editionSlug}
                editionDate={item.editionDate}
                href={favoriteHref(item.editionSlug, item.comicSlug)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
