import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { snapshotFromComic, type FavoriteSnapshot } from "./favorites-snapshot";
import {
  addFavoriteToStore,
  createEmptyStore,
  mergeFavoritesIntoStore,
  removeFavoriteFromStore,
} from "./favorites-store";
import type { Comic } from "./types";

function comic(id: string): Comic {
  return {
    id,
    number: 1,
    series: "xkcd",
    seriesSlug: "xkcd",
    title: id,
    author: "Randall Munroe",
    type: "estreno",
    tematica: "ciencia",
    originalUrl: "https://xkcd.com/1",
    images: [{ src: `/comics/2026-12-26/${id}.png`, alt: id }],
    translation: { lines: [{ text: "hola" }] },
    analysis: {
      sobreElWebcomic: "a",
      miVision: "b",
      loQueIntentaPlasmar: "c",
      entreLineas: "d",
      quePiensaLaGente: "e",
    },
  };
}

function favorite(id: string, savedAt: string): FavoriteSnapshot {
  return snapshotFromComic(comic(id), "2026-12-26", "2026-12-26", savedAt);
}

describe("favorites store merge", () => {
  it("adds without dropping a favorite saved on another device", () => {
    const first = addFavoriteToStore(createEmptyStore(), favorite("alpha", "2026-12-26T10:00:00.000Z"));
    const second = addFavoriteToStore(first, favorite("beta", "2026-12-26T10:00:05.000Z"));
    assert.deepEqual(
      second.favorites.map((item) => item.comicSlug).sort(),
      ["alpha", "beta"],
    );
  });

  it("does not revive a favorite deleted after the local copy was saved", () => {
    const saved = favorite("alpha", "2026-12-26T10:00:00.000Z");
    const added = addFavoriteToStore(createEmptyStore(), saved);
    const removed = removeFavoriteFromStore(added, saved.key, "2026-12-26T11:00:00.000Z");
    const merged = mergeFavoritesIntoStore(removed, [saved], "2026-12-26T12:00:00.000Z");
    assert.equal(merged.favorites.length, 0);
    assert.equal(merged.removed[saved.key], "2026-12-26T11:00:00.000Z");
  });

  it("imports a favorite saved again after a remote deletion", () => {
    const original = favorite("alpha", "2026-12-26T10:00:00.000Z");
    const removed = removeFavoriteFromStore(
      addFavoriteToStore(createEmptyStore(), original),
      original.key,
      "2026-12-26T11:00:00.000Z",
    );
    const revived = favorite("alpha", "2026-12-26T12:00:00.000Z");
    const merged = mergeFavoritesIntoStore(removed, [revived], "2026-12-26T12:00:01.000Z");
    assert.equal(merged.favorites.length, 1);
    assert.equal(merged.favorites[0]?.savedAt, "2026-12-26T12:00:00.000Z");
    assert.equal(merged.removed[original.key], undefined);
  });
});
