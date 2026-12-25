export function formatEditionChip(edition: { date: string; kind: string }): string {
  const [, month, day] = edition.date.split("-");
  const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const label = `${Number(day)} ${months[Number(month) - 1]}`;
  return edition.kind === "especial" ? `${label} especial` : label;
}

export function comicHref(editionSlug: string, comicId: string): string {
  return `/edicion/${editionSlug}/${comicId}`;
}

export function favoriteKey(editionSlug: string, comicId: string): string {
  return `${editionSlug}--${comicId}`;
}

export function favoriteHref(editionSlug: string, comicId: string): string {
  return `/favoritos/${favoriteKey(editionSlug, comicId)}`;
}

export function comicTeaser(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}
