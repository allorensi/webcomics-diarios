"use client";

import { useEffect, useState } from "react";
import type { ComicImage } from "@/lib/types";

export function ComicLightbox({
  images,
  title,
}: {
  images: ComicImage[];
  title: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [failed, setFailed] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenIndex(null);
      if (event.key === "ArrowRight") {
        setOpenIndex((current) =>
          current === null ? current : (current + 1) % images.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setOpenIndex((current) =>
          current === null ? current : (current - 1 + images.length) % images.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [openIndex, images.length]);

  return (
    <>
      <div className="flex flex-col gap-4">
        {images.map((image, index) => (
          <figure key={image.src} className="overflow-hidden rounded-2xl border border-rule bg-[#f7f2ea]">
            {failed[index] ? (
              <div className="flex min-h-56 flex-col items-center justify-center gap-3 bg-card-2 p-6 text-center">
                <p className="font-display text-xl">La imagen no se ha podido cargar</p>
                <p className="max-w-md text-sm text-muted">{image.alt}</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOpenIndex(index)}
                className="block w-full cursor-zoom-in"
                aria-label={`Ampliar ${title}, imagen ${index + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.src}
                  alt={image.alt}
                  className="mx-auto h-auto w-full object-contain"
                  onError={() => setFailed((current) => ({ ...current, [index]: true }))}
                />
              </button>
            )}
            {image.caption ? (
              <figcaption className="border-t border-rule bg-card px-3 py-2 text-sm text-muted">
                {image.caption}
                {images.length > 1 ? ` · ${index + 1}/${images.length}` : ""}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {openIndex !== null ? (
        <LightboxOverlay
          images={images}
          index={openIndex}
          title={title}
          onClose={() => setOpenIndex(null)}
          onIndex={setOpenIndex}
        />
      ) : null}
    </>
  );
}

function LightboxOverlay({
  images,
  index,
  title,
  onClose,
  onIndex,
}: {
  images: ComicImage[];
  index: number;
  title: string;
  onClose: () => void;
  onIndex: (index: number) => void;
}) {
  const image = images[index];
  const [touchX, setTouchX] = useState<number | null>(null);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0c0907]/95 text-[#f6efe6]"
      role="dialog"
      aria-modal="true"
      aria-label={`Visor de ${title}`}
      onTouchStart={(event) => setTouchX(event.changedTouches[0]?.clientX ?? null)}
      onTouchEnd={(event) => {
        if (touchX === null) return;
        const delta = event.changedTouches[0].clientX - touchX;
        if (delta > 50) onIndex((index - 1 + images.length) % images.length);
        if (delta < -50) onIndex((index + 1) % images.length);
        setTouchX(null);
      }}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="truncate text-sm">
          {title}
          {images.length > 1 ? ` · ${index + 1}/${images.length}` : ""}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[#f6efe6]/40 px-3 py-1 text-sm font-semibold"
        >
          Cerrar
        </button>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.src}
          alt={image.alt}
          className="max-h-full max-w-full object-contain"
        />
      </div>
      {images.length > 1 ? (
        <div className="flex justify-center gap-3 px-4 py-3">
          <button
            type="button"
            className="rounded-full border border-[#f6efe6]/40 px-3 py-1 text-sm"
            onClick={() => onIndex((index - 1 + images.length) % images.length)}
          >
            Anterior
          </button>
          <button
            type="button"
            className="rounded-full border border-[#f6efe6]/40 px-3 py-1 text-sm"
            onClick={() => onIndex((index + 1) % images.length)}
          >
            Siguiente
          </button>
        </div>
      ) : null}
    </div>
  );
}
