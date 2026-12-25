"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { comicTeaser, favoriteKey } from "./format";
import type { Comic, ComicAnalysis, ComicImage, ComicTranslation, ComicType } from "./types";

export const FAVORITES_STORAGE_KEY = "webcomics-diarios:favorites:v1";

export type FavoriteSnapshot = {
  key: string;
  editionSlug: string;
  editionDate: string;
  comicSlug: string;
  serie: string;
  titulo: string;
  autor: string;
  tipo: ComicType;
  tematica: string;
  url: string;
  images: ComicImage[];
  resumen_card: string;
  traduccion: ComicTranslation;
  texto_alternativo?: ComicTranslation["altText"];
  nota_traduccion?: string;
  analisis: ComicAnalysis;
  savedAt: string;
  comic: Comic;
};

type FavoritesContextValue = {
  favorites: FavoriteSnapshot[];
  ready: boolean;
  isFavorite: (editionSlug: string, comicSlug: string) => boolean;
  toggleFavorite: (input: {
    comic: Comic;
    editionSlug: string;
    editionDate: string;
  }) => void;
  getFavorite: (key: string) => FavoriteSnapshot | undefined;
  exportJson: () => string;
  importJson: (raw: string) => { ok: true; count: number } | { ok: false; error: string };
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function snapshotFromComic(
  comic: Comic,
  editionSlug: string,
  editionDate: string,
  savedAt = new Date().toISOString(),
): FavoriteSnapshot {
  return {
    key: favoriteKey(editionSlug, comic.id),
    editionSlug,
    editionDate,
    comicSlug: comic.id,
    serie: comic.series,
    titulo: comic.title,
    autor: comic.author,
    tipo: comic.type,
    tematica: comic.tematica,
    url: comic.originalUrl,
    images: comic.images,
    resumen_card: comic.resumenCard ?? comicTeaser(comic.analysis.miVision),
    traduccion: comic.translation,
    texto_alternativo: comic.translation.altText,
    nota_traduccion: comic.translation.note,
    analisis: comic.analysis,
    savedAt,
    comic,
  };
}

function comicFromSnapshot(value: Record<string, unknown>): Comic | null {
  if (isRecord(value.comic) && typeof value.comic.id === "string" && typeof value.comic.series === "string") {
    return value.comic as Comic;
  }
  if (
    typeof value.comicSlug !== "string" ||
    typeof value.serie !== "string" ||
    typeof value.titulo !== "string" ||
    typeof value.autor !== "string" ||
    typeof value.tematica !== "string" ||
    typeof value.url !== "string" ||
    !Array.isArray(value.images) ||
    !isRecord(value.traduccion) ||
    !isRecord(value.analisis)
  ) {
    return null;
  }
  const tipo = value.tipo;
  if (tipo !== "estreno" && tipo !== "archivo" && tipo !== "sorpresa" && tipo !== "especial") {
    return null;
  }
  return {
    id: value.comicSlug,
    number: typeof value.number === "number" ? value.number : 0,
    series: value.serie,
    seriesSlug: typeof value.seriesSlug === "string" ? value.seriesSlug : value.serie.toLowerCase(),
    title: value.titulo,
    author: value.autor,
    type: tipo,
    tematica: value.tematica,
    originalUrl: value.url,
    images: value.images as Comic["images"],
    translation: value.traduccion as Comic["translation"],
    analysis: value.analisis as Comic["analysis"],
  };
}

function parseSnapshot(value: unknown): FavoriteSnapshot | null {
  if (!isRecord(value)) return null;
  if (typeof value.editionSlug !== "string" || typeof value.comicSlug !== "string") {
    return null;
  }
  const comic = comicFromSnapshot(value);
  if (!comic) return null;
  const editionDate = typeof value.editionDate === "string" ? value.editionDate : "";
  return snapshotFromComic(
    comic,
    value.editionSlug,
    editionDate,
    typeof value.savedAt === "string" ? value.savedAt : new Date().toISOString(),
  );
}

const FAVORITES_EVENT = "webcomics-diarios:favorites";
const EMPTY_FAVORITES: FavoriteSnapshot[] = [];
let cachedRaw = "";
let cachedFavorites: FavoriteSnapshot[] = EMPTY_FAVORITES;

function parseRaw(raw: string): FavoriteSnapshot[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed
      : isRecord(parsed) && Array.isArray(parsed.favorites)
        ? parsed.favorites
        : [];
    return list
      .map(parseSnapshot)
      .filter((item): item is FavoriteSnapshot => item !== null);
  } catch {
    return [];
  }
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(FAVORITES_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(FAVORITES_EVENT, onStoreChange);
  };
}

function getClientSnapshot(): FavoriteSnapshot[] {
  const raw = localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "[]";
  if (raw === cachedRaw) {
    return cachedFavorites;
  }
  cachedRaw = raw;
  cachedFavorites = parseRaw(raw);
  return cachedFavorites;
}

function getServerSnapshot(): FavoriteSnapshot[] {
  return EMPTY_FAVORITES;
}

function writeStorage(favorites: FavoriteSnapshot[]) {
  const raw = JSON.stringify(favorites);
  localStorage.setItem(FAVORITES_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedFavorites = favorites;
  window.dispatchEvent(new Event(FAVORITES_EVENT));
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const favorites = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const ready = true;

  const persist = useCallback((next: FavoriteSnapshot[]) => {
    writeStorage(next);
  }, []);

  const isFavorite = useCallback(
    (editionSlug: string, comicSlug: string) =>
      favorites.some((item) => item.key === favoriteKey(editionSlug, comicSlug)),
    [favorites],
  );

  const toggleFavorite = useCallback(
    (input: { comic: Comic; editionSlug: string; editionDate: string }) => {
      const key = favoriteKey(input.editionSlug, input.comic.id);
      const exists = favorites.some((item) => item.key === key);
      const next = exists
        ? favorites.filter((item) => item.key !== key)
        : [snapshotFromComic(input.comic, input.editionSlug, input.editionDate), ...favorites];
      persist(next);
    },
    [favorites, persist],
  );

  const getFavorite = useCallback(
    (key: string) => favorites.find((item) => item.key === key),
    [favorites],
  );

  const exportJson = useCallback(() => JSON.stringify(favorites, null, 2), [favorites]);

  const importJson = useCallback(
    (raw: string) => {
      try {
        const parsed: unknown = JSON.parse(raw);
        const list = Array.isArray(parsed)
          ? parsed
          : isRecord(parsed) && Array.isArray(parsed.favorites)
            ? parsed.favorites
            : null;
        if (!list) {
          return { ok: false as const, error: "El JSON no contiene una lista de favoritos." };
        }
        const imported = list
          .map(parseSnapshot)
          .filter((item): item is FavoriteSnapshot => item !== null);
        if (imported.length === 0) {
          return { ok: false as const, error: "No se encontró ningún favorito válido." };
        }
        const merged = new Map(favorites.map((item) => [item.key, item]));
        for (const item of imported) {
          merged.set(item.key, item);
        }
        persist(Array.from(merged.values()));
        return { ok: true as const, count: imported.length };
      } catch {
        return { ok: false as const, error: "No se pudo leer el JSON." };
      }
    },
    [favorites, persist],
  );

  const value = useMemo(
    () => ({
      favorites,
      ready,
      isFavorite,
      toggleFavorite,
      getFavorite,
      exportJson,
      importJson,
    }),
    [favorites, ready, isFavorite, toggleFavorite, getFavorite, exportJson, importJson],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites debe usarse dentro de FavoritesProvider");
  }
  return context;
}
