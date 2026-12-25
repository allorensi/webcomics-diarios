import { TYPE_PILLS, type ComicType } from "@/lib/types";

export function ComicTags({
  type,
  tematica,
  tone = "default",
}: {
  type: ComicType;
  tematica: string;
  tone?: "default" | "poster";
}) {
  return (
    <div
      className={`comic-tags flex min-w-0 flex-wrap items-center gap-1.5${
        tone === "poster" ? " comic-tags-poster" : ""
      }`}
    >
      <span className="amber-pill">{TYPE_PILLS[type]}</span>
      <span className="topic-pill">{tematica}</span>
    </div>
  );
}
