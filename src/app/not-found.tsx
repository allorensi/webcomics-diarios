import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-start justify-center gap-4 px-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted">Webcomics Diarios</p>
      <h1 className="font-display text-4xl">Esta página no está en el kiosco</h1>
      <p className="leading-7 text-ink-soft">
        Puede que la edición aún no se haya publicado o que el enlace esté incompleto.
      </p>
      <Link href="/" className="rounded-full bg-accent px-4 py-2 font-semibold text-[#1a120c]">
        Volver a la última edición
      </Link>
    </main>
  );
}
