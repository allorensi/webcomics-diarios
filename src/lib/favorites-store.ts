import {
  emptyFavoritesStore,
  parseFavoritesStore,
  type FavoriteSnapshot,
  type FavoritesStore,
} from "./favorites-snapshot";

function sortFavorites(favorites: FavoriteSnapshot[]): FavoriteSnapshot[] {
  return [...favorites].sort((a, b) => {
    if (a.savedAt !== b.savedAt) {
      return a.savedAt < b.savedAt ? 1 : -1;
    }
    return a.key < b.key ? 1 : -1;
  });
}

function stamp(store: FavoritesStore, now: string): FavoritesStore {
  return {
    ...store,
    version: 1,
    updatedAt: now,
    favorites: sortFavorites(store.favorites),
  };
}

export function addFavoriteToStore(
  store: FavoritesStore,
  favorite: FavoriteSnapshot,
  now = new Date().toISOString(),
): FavoritesStore {
  const current = parseFavoritesStore(store);
  const favorites = current.favorites.filter((item) => item.key !== favorite.key);
  const removed = { ...current.removed };
  delete removed[favorite.key];
  return stamp(
    {
      ...current,
      favorites: [favorite, ...favorites],
      removed,
    },
    now,
  );
}

export function removeFavoriteFromStore(
  store: FavoritesStore,
  key: string,
  now = new Date().toISOString(),
): FavoritesStore {
  const current = parseFavoritesStore(store);
  return stamp(
    {
      ...current,
      favorites: current.favorites.filter((item) => item.key !== key),
      removed: {
        ...current.removed,
        [key]: now,
      },
    },
    now,
  );
}

export function mergeFavoritesIntoStore(
  store: FavoritesStore,
  incoming: FavoriteSnapshot[],
  now = new Date().toISOString(),
): FavoritesStore {
  const current = parseFavoritesStore(store);
  const byKey = new Map(current.favorites.map((item) => [item.key, item]));
  const removed = { ...current.removed };

  for (const favorite of incoming) {
    const tombstone = removed[favorite.key];
    if (tombstone && tombstone >= favorite.savedAt) {
      continue;
    }
    const existing = byKey.get(favorite.key);
    if (!existing || favorite.savedAt >= existing.savedAt) {
      byKey.set(favorite.key, favorite);
    }
    delete removed[favorite.key];
  }

  return stamp(
    {
      ...current,
      favorites: Array.from(byKey.values()),
      removed,
    },
    now,
  );
}

export function createEmptyStore(): FavoritesStore {
  return emptyFavoritesStore();
}
