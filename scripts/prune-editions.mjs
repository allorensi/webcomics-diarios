#!/usr/bin/env node
/**
 * Borra ediciones y carpetas de imágenes fuera de la ventana de 7 días.
 * Los favoritos conservan su propia copia (texto en el almacén sincronizado e
 * imágenes permanentes) y no dependen de estos archivos.
 *
 * Uso:
 *   node scripts/prune-editions.mjs
 *   node scripts/prune-editions.mjs --dry-run
 */
import { readdir, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";

const RETENTION_DAYS = 7;
const ROOT = process.cwd();
const EDITIONS_DIR = path.join(ROOT, "content/editions");
const COMICS_DIR = path.join(ROOT, "public/comics");
const dryRun = process.argv.includes("--dry-run");

function shiftIsoDate(date, days) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

async function exists(target) {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
}

const files = (await readdir(EDITIONS_DIR)).filter((file) => file.endsWith(".json"));
const editions = [];

for (const file of files) {
  const raw = await readFile(path.join(EDITIONS_DIR, file), "utf8");
  const parsed = JSON.parse(raw);
  if (typeof parsed.slug !== "string" || typeof parsed.date !== "string") {
    throw new Error(`${file} no tiene slug o date válidos.`);
  }
  editions.push({ file, slug: parsed.slug, date: parsed.date });
}

if (editions.length === 0) {
  console.log("No hay ediciones que podar.");
  process.exit(0);
}

const latestDate = editions.reduce((latest, edition) => (edition.date > latest ? edition.date : latest), editions[0].date);
const cutoff = shiftIsoDate(latestDate, -(RETENTION_DAYS - 1));
const stale = editions.filter((edition) => edition.date < cutoff);
const keptSlugs = new Set(editions.filter((edition) => edition.date >= cutoff).map((edition) => edition.slug));

console.log(`Última edición: ${latestDate}`);
console.log(`Conservar desde: ${cutoff} (${RETENTION_DAYS} días)`);
console.log(`Ediciones a borrar: ${stale.length}`);

for (const edition of stale) {
  const jsonPath = path.join(EDITIONS_DIR, edition.file);
  const comicsPath = path.join(COMICS_DIR, edition.slug);
  console.log(`${dryRun ? "[dry-run] " : ""}Borrar ${edition.file}`);
  if (!dryRun) {
    await rm(jsonPath);
  }
  if (await exists(comicsPath)) {
    console.log(`${dryRun ? "[dry-run] " : ""}Borrar public/comics/${edition.slug}/`);
    if (!dryRun) {
      await rm(comicsPath, { recursive: true, force: true });
    }
  }
}

if (await exists(COMICS_DIR)) {
  const folders = await readdir(COMICS_DIR);
  for (const folder of folders) {
    if (keptSlugs.has(folder)) continue;
    const comicsPath = path.join(COMICS_DIR, folder);
    const info = await stat(comicsPath);
    if (!info.isDirectory()) continue;
    if (stale.some((edition) => edition.slug === folder)) continue;
    console.log(`${dryRun ? "[dry-run] " : ""}Borrar carpeta huérfana public/comics/${folder}/`);
    if (!dryRun) {
      await rm(comicsPath, { recursive: true, force: true });
    }
  }
}

console.log(
  "Los webcomics guardados en Favoritos conservan su propia copia (ficha e imágenes permanentes) y siguen siendo legibles aunque se pode la edición.",
);
