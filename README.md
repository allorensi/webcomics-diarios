# Webcomics Diarios

El kiosco de webcomics de Alex: cada mañana, una edición con la imagen de cada tira, la traducción al castellano y el análisis editorial.

## Qué incluye

- Portada `/` con la última edición en una parrilla de fichas
- Permalink de edición `/edicion/[slug]`
- Ficha de cada webcomic `/edicion/[slug]/[comicSlug]`
- Archivo `/archivo` con búsqueda por serie y tipo
- Tema editorial oscuro por defecto, modo día, visor a pantalla completa y diseño adaptable

## Desarrollo

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm start
```

## Publicar una edición

Las ediciones viven en `content/editions/<slug>.json` y las imágenes en `public/comics/<slug>/`. El `id` de cada webcomic es también su slug de ficha. El esquema y los pasos están en [PUBLISHING.md](./PUBLISHING.md).

## Despliegue

El proyecto está listo para Vercel: importa el repositorio y despliega con la configuración por defecto de Next.js.
