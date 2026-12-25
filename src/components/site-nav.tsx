"use client";

import Link from "next/link";
import { useFavorites } from "@/lib/favorites";

export function SiteNav() {
  const { favorites, ready } = useFavorites();
  const count = ready ? favorites.length : 0;

  return (
    <nav className="flex gap-2 text-sm font-semibold">
      <Link
        href="/"
        className="rounded-full border border-rule bg-card px-3 py-1.5 text-ink-soft hover:border-accent hover:text-ink"
      >
        Hoy
      </Link>
      <Link
        href="/favoritos"
        className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-card px-3 py-1.5 text-ink-soft hover:border-accent hover:text-ink"
      >
        Favoritos
        {count > 0 ? (
          <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-[#1a120c]">
            {count}
          </span>
        ) : null}
      </Link>
      <Link
        href="/archivo"
        className="rounded-full border border-rule bg-card px-3 py-1.5 text-ink-soft hover:border-accent hover:text-ink"
      >
        Archivo
      </Link>
    </nav>
  );
}
