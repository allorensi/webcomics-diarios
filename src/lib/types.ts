export const COMIC_TYPES = ["estreno", "archivo", "sorpresa", "especial"] as const;
export type ComicType = (typeof COMIC_TYPES)[number];

export const EDITION_KINDS = ["diaria", "especial"] as const;
export type EditionKind = (typeof EDITION_KINDS)[number];

export type ComicImage = {
  src: string;
  alt: string;
  caption?: string;
};

export type TranslationLine = {
  panel?: string;
  speaker?: string;
  original?: string;
  text: string;
};

export type ComicTranslation = {
  intro?: string;
  lines: TranslationLine[];
  altText?: {
    label?: string;
    original?: string;
    text: string;
  };
  note?: string;
};

export type ComicAnalysis = {
  sobreElWebcomic: string;
  miVision: string;
  loQueIntentaPlasmar: string;
  entreLineas: string;
  quePiensaLaGente: string;
};

export type Comic = {
  id: string;
  number: number;
  series: string;
  seriesSlug: string;
  title: string;
  titleEs?: string;
  author: string;
  type: ComicType;
  tematica: string;
  originalUrl: string;
  originalDate?: string;
  warning?: string;
  destacado?: boolean;
  resumenCard?: string;
  images: ComicImage[];
  translation: ComicTranslation;
  analysis: ComicAnalysis;
  surpriseNote?: string;
};

export type FavoriteStatus = {
  series: string;
  publishedToday: boolean;
  lastPublication: string;
};

export type Edition = {
  slug: string;
  date: string;
  kind: EditionKind;
  title: string;
  summary: string;
  checkedAt?: string;
  intro?: string;
  favoritesStatus?: FavoriteStatus[];
  comics: Comic[];
};

export const TYPE_LABELS: Record<ComicType, string> = {
  estreno: "Estreno",
  archivo: "Archivo",
  sorpresa: "Sorpresa",
  especial: "Especial",
};

export const TYPE_PILLS: Record<ComicType, string> = {
  estreno: "✦ Estreno hoy",
  archivo: "✦ Archivo",
  sorpresa: "✦ Sorpresa del día",
  especial: "✦ Especial",
};

export const RETENTION_DAYS = 7;

export function seriesRibbonClass(seriesSlug: string): string {
  return `ribbon-series-${seriesSlug}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isComicType(value: unknown): value is ComicType {
  return isString(value) && (COMIC_TYPES as readonly string[]).includes(value);
}

function isEditionKind(value: unknown): value is EditionKind {
  return isString(value) && (EDITION_KINDS as readonly string[]).includes(value);
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function parseImage(value: unknown, path: string): ComicImage {
  assert(isRecord(value), `${path} debe ser un objeto`);
  assert(isString(value.src) && value.src.length > 0, `${path}.src es obligatorio`);
  assert(isString(value.alt) && value.alt.length > 0, `${path}.alt es obligatorio`);
  return {
    src: value.src,
    alt: value.alt,
    caption: isString(value.caption) ? value.caption : undefined,
  };
}

function parseLine(value: unknown, path: string): TranslationLine {
  assert(isRecord(value), `${path} debe ser un objeto`);
  assert(isString(value.text) && value.text.length > 0, `${path}.text es obligatorio`);
  return {
    panel: isString(value.panel) ? value.panel : undefined,
    speaker: isString(value.speaker) ? value.speaker : undefined,
    original: isString(value.original) ? value.original : undefined,
    text: value.text,
  };
}

function parseComic(value: unknown, path: string): Comic {
  assert(isRecord(value), `${path} debe ser un objeto`);
  assert(isString(value.id), `${path}.id es obligatorio`);
  assert(typeof value.number === "number", `${path}.number es obligatorio`);
  assert(isString(value.series), `${path}.series es obligatorio`);
  assert(isString(value.seriesSlug), `${path}.seriesSlug es obligatorio`);
  assert(isString(value.title), `${path}.title es obligatorio`);
  assert(isString(value.author), `${path}.author es obligatorio`);
  assert(isComicType(value.type), `${path}.type no es válido`);
  assert(isString(value.tematica) && value.tematica.length > 0, `${path}.tematica es obligatorio`);
  assert(isString(value.originalUrl), `${path}.originalUrl es obligatorio`);
  if (value.destacado !== undefined) {
    assert(typeof value.destacado === "boolean", `${path}.destacado debe ser un booleano`);
  }
  if (value.resumenCard !== undefined) {
    assert(isString(value.resumenCard) && value.resumenCard.length > 0, `${path}.resumenCard debe ser un texto`);
  }
  assert(Array.isArray(value.images), `${path}.images debe ser un array`);
  assert(isRecord(value.translation), `${path}.translation es obligatorio`);
  assert(Array.isArray(value.translation.lines), `${path}.translation.lines debe ser un array`);
  const translationLines = value.translation.lines as unknown[];
  assert(isRecord(value.analysis), `${path}.analysis es obligatorio`);

  const analysis = value.analysis;
  for (const key of [
    "sobreElWebcomic",
    "miVision",
    "loQueIntentaPlasmar",
    "entreLineas",
    "quePiensaLaGente",
  ] as const) {
    assert(isString(analysis[key]) && analysis[key].length > 0, `${path}.analysis.${key} es obligatorio`);
  }

  const translation = value.translation;
  let altText: ComicTranslation["altText"];
  if (translation.altText !== undefined) {
    assert(isRecord(translation.altText), `${path}.translation.altText debe ser un objeto`);
    assert(isString(translation.altText.text), `${path}.translation.altText.text es obligatorio`);
    altText = {
      label: isString(translation.altText.label) ? translation.altText.label : undefined,
      original: isString(translation.altText.original) ? translation.altText.original : undefined,
      text: translation.altText.text,
    };
  }

  return {
    id: value.id,
    number: value.number,
    series: value.series,
    seriesSlug: value.seriesSlug,
    title: value.title,
    titleEs: isString(value.titleEs) ? value.titleEs : undefined,
    author: value.author,
    type: value.type,
    tematica: value.tematica,
    originalUrl: value.originalUrl,
    originalDate: isString(value.originalDate) ? value.originalDate : undefined,
    warning: isString(value.warning) ? value.warning : undefined,
    destacado: value.destacado === true ? true : undefined,
    resumenCard: isString(value.resumenCard) ? value.resumenCard : undefined,
    images: value.images.map((image, index) => parseImage(image, `${path}.images[${index}]`)),
    translation: {
      intro: isString(translation.intro) ? translation.intro : undefined,
      lines: translationLines.map((line, index) =>
        parseLine(line, `${path}.translation.lines[${index}]`),
      ),
      altText,
      note: isString(translation.note) ? translation.note : undefined,
    },
    analysis: {
      sobreElWebcomic: analysis.sobreElWebcomic as string,
      miVision: analysis.miVision as string,
      loQueIntentaPlasmar: analysis.loQueIntentaPlasmar as string,
      entreLineas: analysis.entreLineas as string,
      quePiensaLaGente: analysis.quePiensaLaGente as string,
    },
    surpriseNote: isString(value.surpriseNote) ? value.surpriseNote : undefined,
  };
}

export function parseEdition(value: unknown, source = "edición"): Edition {
  assert(isRecord(value), `${source} debe ser un objeto`);
  assert(isString(value.slug), `${source}.slug es obligatorio`);
  assert(isString(value.date), `${source}.date es obligatorio`);
  assert(isEditionKind(value.kind), `${source}.kind no es válido`);
  assert(isString(value.title), `${source}.title es obligatorio`);
  assert(isString(value.summary), `${source}.summary es obligatorio`);
  assert(Array.isArray(value.comics) && value.comics.length > 0, `${source}.comics debe tener al menos un webcomic`);

  let favoritesStatus: FavoriteStatus[] | undefined;
  if (value.favoritesStatus !== undefined) {
    assert(Array.isArray(value.favoritesStatus), `${source}.favoritesStatus debe ser un array`);
    favoritesStatus = value.favoritesStatus.map((item, index) => {
      assert(isRecord(item), `${source}.favoritesStatus[${index}] debe ser un objeto`);
      assert(isString(item.series), `${source}.favoritesStatus[${index}].series es obligatorio`);
      assert(typeof item.publishedToday === "boolean", `${source}.favoritesStatus[${index}].publishedToday es obligatorio`);
      assert(isString(item.lastPublication), `${source}.favoritesStatus[${index}].lastPublication es obligatorio`);
      return {
        series: item.series,
        publishedToday: item.publishedToday,
        lastPublication: item.lastPublication,
      };
    });
  }

  return {
    slug: value.slug,
    date: value.date,
    kind: value.kind,
    title: value.title,
    summary: value.summary,
    checkedAt: isString(value.checkedAt) ? value.checkedAt : undefined,
    intro: isString(value.intro) ? value.intro : undefined,
    favoritesStatus,
    comics: value.comics.map((comic, index) => parseComic(comic, `${source}.comics[${index}]`)),
  };
}
