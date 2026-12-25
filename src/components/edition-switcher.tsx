import Link from "next/link";
import { formatEditionChip } from "@/lib/format";
import type { Edition } from "@/lib/types";

export function EditionSwitcher({
  editions,
  currentSlug,
}: {
  editions: Pick<Edition, "slug" | "title" | "date" | "kind">[];
  currentSlug?: string;
}) {
  return (
    <nav aria-label="Ediciones" className="flex min-w-0 gap-2 overflow-x-auto pb-1">
      {editions.map((edition) => {
        const active = edition.slug === currentSlug;
        return (
          <Link
            key={edition.slug}
            href={`/edicion/${edition.slug}`}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
              active
                ? "border-accent bg-accent text-[#1a120c]"
                : "border-rule bg-card text-ink-soft hover:border-accent hover:text-ink"
            }`}
          >
            {formatEditionChip(edition)}
          </Link>
        );
      })}
    </nav>
  );
}
