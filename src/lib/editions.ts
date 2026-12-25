import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { parseEdition, RETENTION_DAYS, type Comic, type Edition } from "./types";

const EDITIONS_DIR = path.join(process.cwd(), "content/editions");

function compareEditions(a: Edition, b: Edition): number {
  if (a.date !== b.date) {
    return a.date < b.date ? 1 : -1;
  }
  if (a.kind !== b.kind) {
    return a.kind === "especial" ? -1 : 1;
  }
  return a.slug < b.slug ? 1 : -1;
}

async function readEditionFile(filename: string): Promise<Edition> {
  const raw = await readFile(path.join(EDITIONS_DIR, filename), "utf8");
  const parsed: unknown = JSON.parse(raw);
  const edition = parseEdition(parsed, filename);
  const expectedSlug = filename.replace(/\.json$/, "");
  if (edition.slug !== expectedSlug) {
    throw new Error(
      `El slug de ${filename} (${edition.slug}) no coincide con el nombre del archivo.`,
    );
  }
  return edition;
}

function shiftIsoDate(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return shifted.toISOString().slice(0, 10);
}

export function retainRecentEditions(editions: Edition[]): Edition[] {
  if (editions.length === 0) {
    return editions;
  }
  const latestDate = editions.reduce(
    (latest, edition) => (edition.date > latest ? edition.date : latest),
    editions[0].date,
  );
  const cutoff = shiftIsoDate(latestDate, -(RETENTION_DAYS - 1));
  return editions.filter((edition) => edition.date >= cutoff);
}

export async function getAllEditions(): Promise<Edition[]> {
  "use cache";
  cacheLife("max");

  const files = (await readdir(EDITIONS_DIR)).filter((file) => file.endsWith(".json"));
  const editions = await Promise.all(files.map(readEditionFile));
  return retainRecentEditions(editions.sort(compareEditions));
}

export async function getLatestEdition(): Promise<Edition> {
  const editions = await getAllEditions();
  const latest = editions[0];
  if (!latest) {
    throw new Error("No hay ediciones publicadas en content/editions.");
  }
  return latest;
}

export async function getEdition(slug: string): Promise<Edition | undefined> {
  const editions = await getAllEditions();
  return editions.find((edition) => edition.slug === slug);
}

export async function getComic(
  editionSlug: string,
  comicSlug: string,
): Promise<{ edition: Edition; comic: Comic } | undefined> {
  const edition = await getEdition(editionSlug);
  const comic = edition?.comics.find((item) => item.id === comicSlug);
  if (!edition || !comic) {
    return undefined;
  }
  return { edition, comic };
}

export function getAdjacentComics(
  edition: Edition,
  comicSlug: string,
): { previous?: Comic; next?: Comic } {
  const index = edition.comics.findIndex((comic) => comic.id === comicSlug);
  if (index === -1) {
    return {};
  }
  return {
    previous: edition.comics[index - 1],
    next: edition.comics[index + 1],
  };
}

export async function getAdjacentEditions(slug: string): Promise<{
  previous?: Edition;
  next?: Edition;
}> {
  const editions = await getAllEditions();
  const index = editions.findIndex((edition) => edition.slug === slug);
  if (index === -1) {
    return {};
  }
  return {
    previous: editions[index + 1],
    next: editions[index - 1],
  };
}

export type ArchivedComic = Comic & {
  editionSlug: string;
  editionTitle: string;
  editionDate: string;
};

export async function getAllComics(): Promise<ArchivedComic[]> {
  const editions = await getAllEditions();
  return editions.flatMap((edition) =>
    edition.comics.map((comic) => ({
      ...comic,
      editionSlug: edition.slug,
      editionTitle: edition.title,
      editionDate: edition.date,
    })),
  );
}

export function formatEditionDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
