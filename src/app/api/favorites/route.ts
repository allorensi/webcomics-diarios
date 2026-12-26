import { connection } from "next/server";
import {
  addFavorite,
  hasFavoritesBlobStorage,
  loadFavoritesStore,
  mergeFavorites,
  removeFavorite,
} from "@/lib/favorites-blob";
import {
  isRecord,
  parseFavoriteList,
  parseSnapshot,
  type FavoriteSnapshot,
  type FavoritesStore,
} from "@/lib/favorites-snapshot";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: NO_STORE_HEADERS });
}

function unavailable() {
  return json({
    ok: false,
    storage: "unavailable",
    fallback: "localStorage",
    message:
      "BLOB_READ_WRITE_TOKEN no está configurado. Los favoritos siguen guardándose en este navegador.",
    favorites: [],
    updatedAt: null,
  });
}

function ok(store: FavoritesStore) {
  return json({
    ok: true,
    storage: "blob",
    favorites: store.favorites,
    updatedAt: store.updatedAt,
  });
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function favoriteFromBody(body: unknown): FavoriteSnapshot | null {
  if (!isRecord(body)) {
    return parseSnapshot(body);
  }
  return parseSnapshot(body.favorite ?? body);
}

export async function GET() {
  await connection();
  if (!hasFavoritesBlobStorage()) {
    return unavailable();
  }
  try {
    return ok(await loadFavoritesStore());
  } catch (error) {
    return json(
      {
        ok: false,
        storage: "error",
        fallback: "localStorage",
        message: error instanceof Error ? error.message : "No se pudieron leer los favoritos.",
        favorites: [],
        updatedAt: null,
      },
      500,
    );
  }
}

export async function POST(request: Request) {
  await connection();
  if (!hasFavoritesBlobStorage()) {
    return unavailable();
  }
  const body = await readJson(request);
  try {
    if (isRecord(body) && (body.merge === true || Array.isArray(body.favorites))) {
      return ok(await mergeFavorites(parseFavoriteList(body)));
    }
    const favorite = favoriteFromBody(body);
    if (!favorite) {
      return json({ ok: false, message: "No se recibió un favorito válido." }, 400);
    }
    return ok(await addFavorite(favorite));
  } catch (error) {
    return json(
      {
        ok: false,
        storage: "error",
        fallback: "localStorage",
        message: error instanceof Error ? error.message : "No se pudo guardar el favorito.",
      },
      500,
    );
  }
}

export async function PUT(request: Request) {
  await connection();
  if (!hasFavoritesBlobStorage()) {
    return unavailable();
  }
  const body = await readJson(request);
  const favorites = parseFavoriteList(body);
  if (favorites.length === 0 && !(isRecord(body) && Array.isArray(body.favorites))) {
    return json({ ok: false, message: "El JSON no contiene una lista de favoritos." }, 400);
  }
  try {
    return ok(await mergeFavorites(favorites));
  } catch (error) {
    return json(
      {
        ok: false,
        storage: "error",
        fallback: "localStorage",
        message: error instanceof Error ? error.message : "No se pudieron fusionar los favoritos.",
      },
      500,
    );
  }
}

export async function DELETE(request: Request) {
  await connection();
  if (!hasFavoritesBlobStorage()) {
    return unavailable();
  }
  const url = new URL(request.url);
  const body = await readJson(request);
  const key =
    url.searchParams.get("key") ??
    (isRecord(body) && typeof body.key === "string" ? body.key : null);
  if (!key) {
    return json({ ok: false, message: "Falta la clave del favorito." }, 400);
  }
  try {
    return ok(await removeFavorite(key));
  } catch (error) {
    return json(
      {
        ok: false,
        storage: "error",
        fallback: "localStorage",
        message: error instanceof Error ? error.message : "No se pudo quitar el favorito.",
      },
      500,
    );
  }
}
