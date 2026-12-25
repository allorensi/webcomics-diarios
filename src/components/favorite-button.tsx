"use client";

import type { MouseEvent } from "react";
import { useFavorites } from "@/lib/favorites";
import type { Comic } from "@/lib/types";

export function FavoriteButton({
  comic,
  editionSlug,
  editionDate,
  variant = "icon",
}: {
  comic: Comic;
  editionSlug: string;
  editionDate: string;
  variant?: "icon" | "pill" | "poster";
}) {
  const { isFavorite, toggleFavorite, ready } = useFavorites();
  const active = ready && isFavorite(editionSlug, comic.id);
  const label = active ? "Quitar de favoritos" : "Guardar en favoritos";

  function onClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite({ comic, editionSlug, editionDate });
  }

  if (variant === "poster") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={active}
        className={`comic-poster-heart inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
          active
            ? "border-accent bg-accent text-[#1a120c]"
            : "border-white/40 bg-black/30 text-white hover:border-accent hover:text-accent"
        }`}
      >
        <HeartIcon filled={active} />
      </button>
    );
  }

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={active}
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
          active
            ? "border-accent bg-accent text-[#1a120c]"
            : "border-rule bg-card-2 text-ink-soft hover:border-accent hover:text-ink"
        }`}
      >
        <HeartIcon filled={active} />
        {active ? "En favoritos" : "Guardar en favoritos"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${
        active
          ? "border-accent bg-accent/20 text-accent"
          : "border-rule bg-card-2 text-muted hover:border-accent hover:text-accent"
      }`}
    >
      <HeartIcon filled={active} />
    </button>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      className={filled ? "fill-current" : "fill-none"}
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}
