"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { favoriteKey } from "./format";
import {
  FAVORITES_MIGRATED_KEY,
  FAVORITES_PENDING_KEY,
  FAVORITES_STORAGE_KEY,
  isRecord,
  parseFavoriteList,
  parseSnapshot,
  snapshotFromComic,
  type FavoriteSnapshot,
  type PendingFavoriteOp,
} from "./favorites-snapshot";
import type { Comic } from "./types";

export { FAVORITES_STORAGE_KEY, snapshotFromComic };
export type { FavoriteSnapshot };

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
  importJson: (raw: string) => Promise<{ ok: true; count: number } | { ok: false; error: string }>;
};

type FavoritesApiResponse = {
  ok: boolean;
  storage?: string;
  favorites?: unknown;
  message?: string;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);
const FAVORITES_EVENT = "webcomics-diarios:favorites";
const EMPTY_FAVORITES: FavoriteSnapshot[] = [];
let cachedRaw = "";
let cachedFavorites: FavoriteSnapshot[] = EMPTY_FAVORITES;
let syncEpoch = 0;
let syncInFlight: Promise<void> | null = null;

function parseRaw(raw: string): FavoriteSnapshot[] {
  try {
    return parseFavoriteList(JSON.parse(raw) as unknown);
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

function readPending(): PendingFavoriteOp[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(FAVORITES_PENDING_KEY) ?? "[]");
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.flatMap((item): PendingFavoriteOp[] => {
      if (!isRecord(item) || (item.op !== "add" && item.op !== "remove")) {
        return [];
      }
      if (item.op === "remove" && typeof item.key === "string") {
        return [{ op: "remove", key: item.key }];
      }
      const favorite = parseSnapshot(item.favorite);
      return favorite ? [{ op: "add", favorite }] : [];
    });
  } catch {
    return [];
  }
}

function writePending(ops: PendingFavoriteOp[]) {
  localStorage.setItem(FAVORITES_PENDING_KEY, JSON.stringify(ops));
}

function enqueuePending(op: PendingFavoriteOp) {
  const next = readPending().filter((item) => {
    const key = item.op === "add" ? item.favorite.key : item.key;
    const incoming = op.op === "add" ? op.favorite.key : op.key;
    return key !== incoming;
  });
  next.push(op);
  writePending(next);
}

function isMigrated(): boolean {
  return localStorage.getItem(FAVORITES_MIGRATED_KEY) === "1";
}

function markMigrated() {
  localStorage.setItem(FAVORITES_MIGRATED_KEY, "1");
}

async function readApi(response: Response): Promise<FavoritesApiResponse> {
  try {
    return (await response.json()) as FavoritesApiResponse;
  } catch {
    return { ok: false };
  }
}

function applyServerFavorites(payload: FavoritesApiResponse, epoch: number) {
  if (epoch !== syncEpoch || !payload.ok || !Array.isArray(payload.favorites)) {
    return false;
  }
  writeStorage(parseFavoriteList(payload.favorites));
  return true;
}

async function replayPending(): Promise<boolean> {
  const pending = readPending();
  if (pending.length === 0) {
    return true;
  }
  for (const op of pending) {
    const response =
      op.op === "add"
        ? await fetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ favorite: op.favorite }),
            cache: "no-store",
          })
        : await fetch(`/api/favorites?key=${encodeURIComponent(op.key)}`, {
            method: "DELETE",
            cache: "no-store",
          });
    const payload = await readApi(response);
    if (payload.storage === "unavailable") {
      return false;
    }
    if (!payload.ok) {
      return false;
    }
  }
  writePending([]);
  return true;
}

async function syncFavoritesFromServer() {
  const epoch = ++syncEpoch;
  const local = getClientSnapshot();
  try {
    const replayed = await replayPending();
    if (!replayed) {
      return;
    }

    if (!isMigrated() && local.length > 0) {
      const mergeResponse = await fetch("/api/favorites", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorites: local }),
        cache: "no-store",
      });
      const merged = await readApi(mergeResponse);
      if (merged.storage === "unavailable") {
        return;
      }
      if (applyServerFavorites(merged, epoch)) {
        markMigrated();
      }
      return;
    }

    const response = await fetch("/api/favorites", { cache: "no-store" });
    const payload = await readApi(response);
    if (payload.storage === "unavailable") {
      return;
    }
    if (applyServerFavorites(payload, epoch)) {
      markMigrated();
    }
  } catch {
    // Keep the local cache if the network or API is unavailable.
  }
}

function requestSync() {
  if (!syncInFlight) {
    syncInFlight = syncFavoritesFromServer().finally(() => {
      syncInFlight = null;
    });
  }
  return syncInFlight;
}

async function mutateRemote(
  request: () => Promise<Response>,
  fallbackOp: PendingFavoriteOp,
) {
  const epoch = ++syncEpoch;
  try {
    const response = await request();
    const payload = await readApi(response);
    if (payload.storage === "unavailable" || !payload.ok) {
      enqueuePending(fallbackOp);
      return;
    }
    writePending(readPending().filter((item) => {
      const key = item.op === "add" ? item.favorite.key : item.key;
      const done = fallbackOp.op === "add" ? fallbackOp.favorite.key : fallbackOp.key;
      return key !== done;
    }));
    applyServerFavorites(payload, epoch);
    markMigrated();
  } catch {
    enqueuePending(fallbackOp);
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const favorites = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  const ready = true;

  useEffect(() => {
    void requestSync();
    const onFocus = () => {
      void requestSync();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void requestSync();
      }
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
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
      if (exists) {
        writeStorage(favorites.filter((item) => item.key !== key));
        void mutateRemote(
          () =>
            fetch(`/api/favorites?key=${encodeURIComponent(key)}`, {
              method: "DELETE",
              cache: "no-store",
            }),
          { op: "remove", key },
        );
        return;
      }
      const favorite = snapshotFromComic(input.comic, input.editionSlug, input.editionDate);
      writeStorage([favorite, ...favorites]);
      void mutateRemote(
        () =>
          fetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ favorite }),
            cache: "no-store",
          }),
        { op: "add", favorite },
      );
    },
    [favorites],
  );

  const getFavorite = useCallback(
    (key: string) => favorites.find((item) => item.key === key),
    [favorites],
  );

  const exportJson = useCallback(() => JSON.stringify(favorites, null, 2), [favorites]);

  const importJson = useCallback(
    async (raw: string) => {
      try {
        const parsed: unknown = JSON.parse(raw);
        const imported = parseFavoriteList(parsed);
        if (
          imported.length === 0 &&
          !(Array.isArray(parsed) || (isRecord(parsed) && Array.isArray(parsed.favorites)))
        ) {
          return { ok: false as const, error: "El JSON no contiene una lista de favoritos." };
        }
        if (imported.length === 0) {
          return { ok: false as const, error: "No se encontró ningún favorito válido." };
        }
        const merged = new Map(favorites.map((item) => [item.key, item]));
        for (const item of imported) {
          merged.set(item.key, item);
        }
        writeStorage(Array.from(merged.values()));
        const epoch = ++syncEpoch;
        try {
          const response = await fetch("/api/favorites", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ favorites: imported }),
            cache: "no-store",
          });
          const payload = await readApi(response);
          if (payload.storage === "unavailable" || !payload.ok) {
            for (const favorite of imported) {
              enqueuePending({ op: "add", favorite });
            }
          } else {
            applyServerFavorites(payload, epoch);
            markMigrated();
          }
        } catch {
          for (const favorite of imported) {
            enqueuePending({ op: "add", favorite });
          }
        }
        return { ok: true as const, count: imported.length };
      } catch {
        return { ok: false as const, error: "No se pudo leer el JSON." };
      }
    },
    [favorites],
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
