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

Una edición diaria se presenta en **15 fichas**: 9 favoritos fijos y 6 recomendaciones, en 3 filas de 5. El `summary` debe describir esa composición, no un recuento antiguo de 10 webcomics.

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
| `seriesSlug` | minúsculas con guiones: `xkcd`, `el-roto`, `existential-comics`, `the-oatmeal`, `oglaf`, `the-perry-bible-fellowship`, `mr-lovenstein`, `hark-a-vagrant`, `war-and-peas`, y el slug de cada serie recomendada |

Los cinco bloques de `analysis` son obligatorios. Cada línea de `translation.lines` necesita `text`. `tematica` también es obligatorio.

El `id` de cada webcomic debe ser único dentro de su edición y usar minúsculas con guiones, porque también es el slug de la ficha: `/edicion/2026-12-26/xkcd-3350`.

## 4. Ventana de 7 días

El kiosco solo muestra las ediciones de los últimos 7 días respecto a la fecha de la edición más reciente (`RETENTION_DAYS = 7`). Al publicar una edición nueva, poda las anteriores:

```bash
node scripts/prune-editions.mjs --dry-run
node scripts/prune-editions.mjs
```

El script borra los JSON de `content/editions/` y las carpetas `public/comics/<slug>/` cuya fecha quede fuera de esa ventana. Los webcomics que Alex haya guardado en **Favoritos** conservan su propia copia en el navegador (imagen, traducción y análisis) y siguen siendo legibles aunque la edición diaria se haya podado.

## 5. Comprobar y publicar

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
