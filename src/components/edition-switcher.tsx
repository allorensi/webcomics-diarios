"use client";

import { useRouter } from "next/navigation";
import type { Edition } from "@/lib/types";

export function EditionSwitcher({
  editions,
  currentSlug,
}: {
  editions: Pick<Edition, "slug" | "title">[];
  currentSlug?: string;
}) {
  const router = useRouter();

  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm sm:flex-row sm:items-center">
      <span className="shrink-0 font-semibold">Saltar a una edición</span>
      <select
        value={currentSlug ?? editions[0]?.slug}
        onChange={(event) => router.push(`/edicion/${event.target.value}`)}
        className="panel-rule w-full min-w-0 max-w-full flex-1 bg-card px-3 py-2 text-sm"
        aria-label="Elegir edición"
      >
        {editions.map((edition) => (
          <option key={edition.slug} value={edition.slug}>
            {edition.slug} · {edition.title}
          </option>
        ))}
      </select>
    </label>
  );
}
