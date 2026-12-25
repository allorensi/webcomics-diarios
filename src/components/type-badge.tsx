import { TYPE_LABELS, type ComicType } from "@/lib/types";

export function TypeBadge({ type }: { type: ComicType }) {
  return (
    <span className={`badge-${type} inline-flex px-2 py-0.5 text-xs font-bold uppercase tracking-wide`}>
      {TYPE_LABELS[type]}
    </span>
  );
}
