import { comicTeaser, favoriteKey } from "./format";
import type { Comic, ComicAnalysis, ComicImage, ComicTranslation, ComicType } from "./types";

export const FAVORITES_STORAGE_KEY = "webcomics-diarios:favorites:v1";
export const FAVORITES_MIGRATED_KEY = "webcomics-diarios:favorites:migrated:v1";
export const FAVORITES_PENDING_KEY = "webcomics-diarios:favorites:pending:v1";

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

export type FavoritesStore = {
  version: 1;
  updatedAt: string;
  favorites: FavoriteSnapshot[];
  removed: Record<string, string>;
};

export type PendingFavoriteOp =
  | { op: "add"; favorite: FavoriteSnapshot }
  | { op: "remove"; key: string };

const COMIC_IMAGE_SRC = /^\/comics\/([A-Za-z0-9._-]+)\/([A-Za-z0-9._-]+)$/;

export function isRecord(value: unknown): value is Record<string, unknown> {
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

export function parseSnapshot(value: unknown): FavoriteSnapshot | null {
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

export function parseFavoriteList(value: unknown): FavoriteSnapshot[] {
  const list = Array.isArray(value)
    ? value
    : isRecord(value) && Array.isArray(value.favorites)
      ? value.favorites
      : [];
  return list.map(parseSnapshot).filter((item): item is FavoriteSnapshot => item !== null);
}

export function emptyFavoritesStore(updatedAt = new Date().toISOString()): FavoritesStore {
  return {
    version: 1,
    updatedAt,
    favorites: [],
    removed: {},
  };
}

export function parseFavoritesStore(value: unknown): FavoritesStore {
  if (Array.isArray(value)) {
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      favorites: parseFavoriteList(value),
      removed: {},
    };
  }
  if (!isRecord(value)) {
    return emptyFavoritesStore();
  }
  const removed: Record<string, string> = {};
  if (isRecord(value.removed)) {
    for (const [key, removedAt] of Object.entries(value.removed)) {
      if (typeof removedAt === "string" && removedAt.length > 0) {
        removed[key] = removedAt;
      }
    }
  }
  return {
    version: 1,
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : new Date().toISOString(),
    favorites: parseFavoriteList(value.favorites ?? value),
    removed,
  };
}

export function originalComicImageSrc(src: string): string | null {
  if (COMIC_IMAGE_SRC.test(src)) {
    return src;
  }
  try {
    const url = new URL(src, "https://webcomics.local");
    if (url.pathname !== "/api/favorites/image") {
      return null;
    }
    const original = url.searchParams.get("src");
    return original && COMIC_IMAGE_SRC.test(original) ? original : null;
  } catch {
    return null;
  }
}

export function favoriteImageApiSrc(src: string): string {
  const original = originalComicImageSrc(src);
  if (!original) {
    return src;
  }
  return `/api/favorites/image?src=${encodeURIComponent(original)}`;
}

export function withPermanentImageSrcs(snapshot: FavoriteSnapshot): FavoriteSnapshot {
  const images = snapshot.images.map((image) => ({
    ...image,
    src: favoriteImageApiSrc(image.src),
  }));
  return {
    ...snapshot,
    images,
    comic: {
      ...snapshot.comic,
      images: snapshot.comic.images.map((image) => ({
        ...image,
        src: favoriteImageApiSrc(image.src),
      })),
    },
  };
}

export function parseComicImageSrc(src: string): { slug: string; file: string; original: string } | null {
  const original = originalComicImageSrc(src);
  if (!original) {
    return null;
  }
  const match = COMIC_IMAGE_SRC.exec(original);
  if (!match) {
    return null;
  }
  return { slug: match[1], file: match[2], original };
}

export function favoriteImageBlobPath(src: string): string | null {
  const parsed = parseComicImageSrc(src);
  if (!parsed) {
    return null;
  }
  return `favorites/images/${parsed.slug}/${parsed.file}`;
}
