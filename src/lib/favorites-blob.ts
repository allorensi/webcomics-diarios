import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  BlobNotFoundError,
  BlobPreconditionFailedError,
  get,
  head,
  put,
} from "@vercel/blob";
import {
  emptyFavoritesStore,
  favoriteImageBlobPath,
  parseComicImageSrc,
  parseFavoritesStore,
  withPermanentImageSrcs,
  type FavoriteSnapshot,
  type FavoritesStore,
} from "./favorites-snapshot";
import {
  addFavoriteToStore,
  mergeFavoritesIntoStore,
  removeFavoriteFromStore,
} from "./favorites-store";

export const FAVORITES_BLOB_PATH = "favorites/store.json";

const STORE_PUT_OPTIONS = {
  access: "private" as const,
  addRandomSuffix: false,
  allowOverwrite: true,
  contentType: "application/json",
};

const IMAGE_CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export function hasFavoritesBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function readStoreEtag(): Promise<string | null> {
  try {
    const metadata = await head(FAVORITES_BLOB_PATH);
    return metadata.etag || null;
  } catch (error) {
    if (error instanceof BlobNotFoundError) {
      return null;
    }
    throw error;
  }
}

async function readBlobText(pathname: string): Promise<string | null> {
  const result = await get(pathname, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return null;
  }
  return new Response(result.stream).text();
}

export async function readFavoritesStore(): Promise<{ store: FavoritesStore; etag: string | null }> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const etag = await readStoreEtag();
    if (!etag) {
      return { store: emptyFavoritesStore(), etag: null };
    }
    const text = await readBlobText(FAVORITES_BLOB_PATH);
    const latestEtag = await readStoreEtag();
    if (latestEtag !== etag) {
      continue;
    }
    if (!text) {
      return { store: emptyFavoritesStore(), etag };
    }
    try {
      return {
        store: parseFavoritesStore(JSON.parse(text) as unknown),
        etag,
      };
    } catch {
      return { store: emptyFavoritesStore(), etag };
    }
  }
  throw new Error("No se pudo leer una versión estable del almacén de favoritos.");
}

async function writeFavoritesStore(store: FavoritesStore, etag: string | null): Promise<void> {
  await put(FAVORITES_BLOB_PATH, JSON.stringify(store), {
    ...STORE_PUT_OPTIONS,
    ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
  });
}

async function persistFavoriteImages(snapshot: FavoriteSnapshot): Promise<FavoriteSnapshot> {
  const images = snapshot.comic.images.length > 0 ? snapshot.comic.images : snapshot.images;
  await Promise.all(
    images.map(async (image) => {
      const parsed = parseComicImageSrc(image.src);
      const blobPath = favoriteImageBlobPath(image.src);
      if (!parsed || !blobPath) {
        return;
      }
      const filePath = path.join(process.cwd(), "public", "comics", parsed.slug, parsed.file);
      try {
        const body = await readFile(filePath);
        const ext = path.extname(parsed.file).toLowerCase();
        await put(blobPath, body, {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: IMAGE_CONTENT_TYPES[ext] ?? "application/octet-stream",
        });
      } catch {
        // The original file may already have been pruned; keep the snapshot readable.
      }
    }),
  );
  return withPermanentImageSrcs(snapshot);
}

async function persistStoreImages(store: FavoritesStore): Promise<FavoritesStore> {
  const favorites = await Promise.all(store.favorites.map((favorite) => persistFavoriteImages(favorite)));
  return { ...store, favorites };
}

async function mutateStore(
  mutator: (store: FavoritesStore) => FavoritesStore | Promise<FavoritesStore>,
): Promise<FavoritesStore> {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const current = await readFavoritesStore();
    const next = await mutator(current.store);
    try {
      await writeFavoritesStore(next, current.etag);
      return next;
    } catch (error) {
      const conflict =
        error instanceof BlobPreconditionFailedError ||
        (error instanceof Error &&
          (error.name === "BlobPreconditionFailedError" ||
            /overwrite|exists|precondition|etag mismatch/i.test(error.message)));
      if (!conflict || attempt === 5) {
        throw error;
      }
    }
  }
  throw new Error("No se pudo actualizar el almacén de favoritos.");
}

export async function loadFavoritesStore(): Promise<FavoritesStore> {
  const { store } = await readFavoritesStore();
  return {
    ...store,
    favorites: store.favorites.map((favorite) => withPermanentImageSrcs(favorite)),
  };
}

export async function addFavorite(favorite: FavoriteSnapshot): Promise<FavoritesStore> {
  const persisted = await persistFavoriteImages(favorite);
  return mutateStore((store) => persistStoreImages(addFavoriteToStore(store, persisted)));
}

export async function removeFavorite(key: string): Promise<FavoritesStore> {
  return mutateStore((store) => persistStoreImages(removeFavoriteFromStore(store, key)));
}

export async function mergeFavorites(favorites: FavoriteSnapshot[]): Promise<FavoritesStore> {
  const persisted = await Promise.all(favorites.map((favorite) => persistFavoriteImages(favorite)));
  return mutateStore((store) => persistStoreImages(mergeFavoritesIntoStore(store, persisted)));
}

export async function readFavoriteImage(src: string): Promise<{
  body: Buffer | ReadableStream<Uint8Array>;
  contentType: string;
} | null> {
  const parsed = parseComicImageSrc(src);
  const blobPath = favoriteImageBlobPath(src);
  if (!parsed || !blobPath) {
    return null;
  }

  if (hasFavoritesBlobStorage()) {
    const blob = await get(blobPath, { access: "private", useCache: false });
    if (blob?.statusCode === 200 && blob.stream) {
      return {
        body: blob.stream,
        contentType: blob.blob.contentType || IMAGE_CONTENT_TYPES[path.extname(parsed.file).toLowerCase()] || "application/octet-stream",
      };
    }
  }

  try {
    const filePath = path.join(process.cwd(), "public", "comics", parsed.slug, parsed.file);
    const body = await readFile(filePath);
    const contentType =
      IMAGE_CONTENT_TYPES[path.extname(parsed.file).toLowerCase()] ?? "application/octet-stream";
    if (hasFavoritesBlobStorage()) {
      try {
        await put(blobPath, body, {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType,
        });
      } catch {
        // Serving the original file is enough if the permanent copy fails.
      }
    }
    return { body, contentType };
  } catch {
    return null;
  }
}
