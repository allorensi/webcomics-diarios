import { FAVORITE_SERIES } from "@/lib/types";

export function FavoritesBar({ counts }: { counts: Record<string, number> }) {
  return (
    <section className="comic-frame p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-xl">Favoritos fijos</h2>
        <p className="text-sm text-muted">9 series · tiras publicadas en el kiosco</p>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-9">
        {FAVORITE_SERIES.map((series) => (
          <li key={series.slug} className="panel-rule bg-paper-2 px-2 py-2 text-center">
            <p className="text-xs font-bold leading-tight">{series.name}</p>
            <p className="mt-1 font-display text-2xl">{counts[series.slug] ?? 0}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
