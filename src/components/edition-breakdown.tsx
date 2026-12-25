import Link from "next/link";
import { comicHref } from "@/lib/format";
import type { Comic } from "@/lib/types";

type BreakdownTone = "destacado" | "fijos" | "recomendaciones";

type BreakdownRow = {
  tone: BreakdownTone;
  label: string;
  comics: Comic[];
  showReleaseKind: boolean;
};

function classifyEditionComics(comics: Comic[]): BreakdownRow[] {
  const featured = comics.filter((comic) => comic.destacado);
  const favorites = comics.filter(
    (comic) => !comic.destacado && (comic.type === "estreno" || comic.type === "archivo"),
  );
  const recommendations = comics.filter(
    (comic) => !comic.destacado && comic.type === "sorpresa",
  );

  const rows: BreakdownRow[] = [];

  if (featured.length > 0) {
    rows.push({
      tone: "destacado",
      label: "Destacado",
      comics: featured,
      showReleaseKind: false,
    });
  }

  if (favorites.length > 0) {
    rows.push({
      tone: "fijos",
      label: "Favoritos fijos",
      comics: favorites,
      showReleaseKind: true,
    });
  }

  if (recommendations.length > 0) {
    rows.push({
      tone: "recomendaciones",
      label: "Recomendaciones",
      comics: recommendations,
      showReleaseKind: false,
    });
  }

  return rows;
}

export function hasEditionBreakdown(comics: Comic[]): boolean {
  return classifyEditionComics(comics).length > 0;
}

export function EditionBreakdown({
  editionSlug,
  comics,
}: {
  editionSlug: string;
  comics: Comic[];
}) {
  const rows = classifyEditionComics(comics);

  if (rows.length === 0) {
    return null;
  }

  return (
    <div className="edition-breakdown">
      <table>
        <caption className="sr-only">Composición de esta edición</caption>
        <tbody>
          {rows.map((row) => (
            <tr key={row.tone} className={`edition-breakdown-row edition-breakdown-${row.tone}`}>
              <th scope="row">
                <span className="edition-breakdown-heading">
                  <span className="edition-breakdown-label">{row.label}</span>
                  <span className="edition-breakdown-count">{row.comics.length}</span>
                </span>
              </th>
              <td>
                <ul className="edition-breakdown-list">
                  {row.comics.map((comic) => (
                    <li key={comic.id}>
                      <Link
                        href={comicHref(editionSlug, comic.id)}
                        className="edition-breakdown-chip"
                      >
                        <span>{comic.series}</span>
                        {row.showReleaseKind ? (
                          <span
                            className={
                              comic.type === "estreno"
                                ? "edition-breakdown-kind edition-breakdown-kind-estreno"
                                : "edition-breakdown-kind edition-breakdown-kind-archivo"
                            }
                          >
                            {comic.type === "estreno" ? "Estreno" : "Archivo"}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
