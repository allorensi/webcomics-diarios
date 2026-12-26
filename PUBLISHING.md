# Cómo publicar una edición nueva

Cada mañana se añade **un archivo JSON** y **las imágenes** de esa edición. El sitio se reconstruye solo en Vercel al hacer commit.

## 1. Guardar las imágenes

Crea la carpeta:

```text
public/comics/<slug>/
```

Ejemplo: `public/comics/2026-12-26/`.

Descarga cada tira desde su página oficial y guarda un PNG, JPG, WEBP o GIF real (nunca una página HTML de error). Nombres recomendados:

```text
public/comics/2026-12-26/xkcd-3350.png
public/comics/2026-12-26/el-roto-titulo.webp
```

Si una imagen no se puede descargar, deja `images` como array vacío `[]`. La ficha mostrará un botón hacia la página original.

## 2. Crear el JSON

Copia una edición anterior y guarda el archivo como:

```text
content/editions/<slug>.json
```

El `slug` debe coincidir con el nombre del archivo:

- edición diaria: `2026-12-26`
- edición especial: `2026-12-26-especial`

Las ediciones se ordenan de más reciente a más antigua. Si el mismo día hay una diaria y una especial, la especial aparece primero.

Una edición diaria se presenta en **15 fichas** en 3 filas de 5, salvo que haya un webcomic con `destacado: true`. En ese caso la portada muestra primero una fila propia a ancho completo y debajo las 15 fichas. El `summary` sigue usándose en metadatos y en el archivo. En `/` y `/edicion/[slug]`, debajo de la fecha, la portada genera sola una tabla de color a partir de `comics`: destacado (`destacado: true`), favoritos fijos (`estreno` o `archivo` no destacados) y recomendaciones (`sorpresa`).

La edición `2026-12-25` tiene **16 webcomics**: 1 Dilbert destacado a ancho completo, 10 favoritos fijos (incluido Work Chronicles) y 5 recomendaciones. Debajo de Dilbert quedan 3 filas exactas de 5.

## 3. Esquema

```json
{
  "slug": "2026-12-26",
  "date": "2026-12-26",
  "kind": "diaria",
  "title": "Webcomics del día — 26 de diciembre de 2026",
  "summary": "Resumen breve de la edición.",
  "checkedAt": "Opcional: cuándo se comprobó el estado de los favoritos.",
  "intro": "Opcional: nota editorial de la edición.",
  "favoritesStatus": [
    {
      "series": "xkcd",
      "publishedToday": true,
      "lastPublication": "«Título», fecha"
    }
  ],
  "comics": [
    {
      "id": "xkcd-3350",
      "number": 1,
      "series": "xkcd",
      "seriesSlug": "xkcd",
      "title": "Título original",
      "titleEs": "Título en castellano, si hace falta",
      "author": "Autor",
      "type": "estreno",
      "tematica": "Ciencia y humor",
      "originalUrl": "https://xkcd.com/3350/",
      "originalDate": "26 de diciembre de 2026",
      "warning": "Opcional: aviso de contenido",
      "destacado": false,
      "resumenCard": "Opcional: resumen breve para la ficha destacada a ancho completo",
      "images": [
        {
          "src": "/comics/2026-12-26/xkcd-3350.png",
          "alt": "Descripción de la tira",
          "caption": "Pie de foto opcional"
        }
      ],
      "translation": {
        "intro": "Opcional",
        "lines": [
          {
            "panel": "Viñeta 1",
            "speaker": "Personaje",
            "original": "English line",
            "text": "«Traducción al castellano.»"
          }
        ],
        "altText": {
          "label": "Texto alternativo / Alt-text",
          "original": "Hover text",
          "text": "Traducción del alt-text"
        },
        "note": "Opcional: nota de traducción"
      },
      "analysis": {
        "sobreElWebcomic": "…",
        "miVision": "…",
        "loQueIntentaPlasmar": "…",
        "entreLineas": "…",
        "quePiensaLaGente": "…"
      },
      "surpriseNote": "Opcional: nota si es sorpresa o recomendación"
    }
  ]
}
```

### Valores admitidos

| Campo | Valores |
| --- | --- |
| `kind` | `diaria`, `especial` |
| `type` | `estreno`, `archivo`, `sorpresa`, `especial` |
| `tematica` | Etiqueta breve en castellano, por ejemplo `Sátira social`, `Ciencia y humor` o `Filosofía y Navidad` |
| `seriesSlug` | minúsculas con guiones: `xkcd`, `el-roto`, `existential-comics`, `the-oatmeal`, `oglaf`, `the-perry-bible-fellowship`, `mr-lovenstein`, `hark-a-vagrant`, `war-and-peas`, `dilbert`, `work-chronicles`, y el slug de cada serie recomendada |
| `destacado` | Opcional. `true` coloca el webcomic en una fila propia a ancho completo, encima de la parrilla. |
| `resumenCard` | Opcional. Texto breve de la ficha destacada. |

Los cinco bloques de `analysis` son obligatorios. Cada línea de `translation.lines` necesita `text`. `tematica` también es obligatorio.

El `id` de cada webcomic debe ser único dentro de su edición y usar minúsculas con guiones, porque también es el slug de la ficha: `/edicion/2026-12-26/xkcd-3350`.

## 4. Parrilla de la portada

Si una edición incluye un webcomic con `destacado: true`, la portada `/` y `/edicion/[slug]` lo muestran primero en una fila propia a ancho completo. El resto de fichas sigue en filas de 5.

La edición `2026-12-25` tiene **16 webcomics**:

1. Fila destacada a ancho completo: Dilbert (`destacado: true`).
2. Filas 1 y 2 (10 favoritos fijos, 2×5): El Roto, xkcd, Existential Comics, The Oatmeal, The Perry Bible Fellowship, Oglaf, Mr. Lovenstein, Hark! A Vagrant, War and Peas y Work Chronicles.
3. Fila 3 (5 recomendaciones, 1×5): Loading Artist, Three Word Phrase, Nedroid, Extra Fabulous Comics y Webcomic Name.

Debajo de Dilbert quedan 15 fichas, es decir 3 filas exactas de 5.

## 5. Ventana de 7 días

El kiosco solo muestra las ediciones de los últimos 7 días respecto a la fecha de la edición más reciente (`RETENTION_DAYS = 7`). Al publicar una edición nueva, poda las anteriores:

```bash
node scripts/prune-editions.mjs --dry-run
node scripts/prune-editions.mjs
```

El script borra los JSON de `content/editions/` y las carpetas `public/comics/<slug>/` cuya fecha quede fuera de esa ventana. Los webcomics que Alex haya guardado en **Favoritos** conservan su propia copia sincronizada (imagen permanente, traducción y análisis) y siguen siendo legibles aunque la edición diaria se haya podado.

## 6. Comprobar y publicar

```bash
npm run build
```

Si el JSON no cumple el esquema, el build falla con el campo concreto. Después:

```bash
git add content/editions public/comics
git commit -m "Publicar edición 2026-12-26"
git push
```

Vercel despliega la nueva edición en `/`, `/edicion/2026-12-26`, cada ficha `/edicion/2026-12-26/<id>`, `/archivo` y `/favoritos`.
