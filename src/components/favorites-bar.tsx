import { FAVORITE_SERIES } from "@/lib/types";

export function FavoritesBar({ counts }: { counts: Record<string, number> }) {
  return (
    <section className="editorial-card p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-2xl">Favoritos fijos</h2>
        <p className="text-sm text-muted">9 series · tiras publicadas</p>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-9">
        {FAVORITE_SERIES.map((series) => (
          <li key={series.slug} className="rounded-2xl border border-rule bg-card-2 px-2 py-2 text-center">
            <p className="text-xs font-semibold leading-tight text-ink-soft">{series.name}</p>
            <p className="mt-1 font-display text-2xl text-accent">{counts[series.slug] ?? 0}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
