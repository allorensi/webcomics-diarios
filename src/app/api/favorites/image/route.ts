import { connection } from "next/server";
import { readFavoriteImage } from "@/lib/favorites-blob";

export async function GET(request: Request) {
  await connection();
  const src = new URL(request.url).searchParams.get("src");
  if (!src) {
    return new Response("Falta la imagen.", {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const image = await readFavoriteImage(src);
  if (!image) {
    return new Response("Imagen no encontrada.", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const body = image.body instanceof ReadableStream ? image.body : new Uint8Array(image.body);

  return new Response(body, {
    headers: {
      "Content-Type": image.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
