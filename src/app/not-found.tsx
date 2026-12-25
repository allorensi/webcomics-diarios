import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-start justify-center gap-4 px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">Webcomics Diarios</p>
      <h1 className="font-display text-4xl">Esta página no está en el kiosco</h1>
      <p className="font-serif leading-7">
        Puede que la edición aún no se haya publicado o que el enlace esté incompleto.
      </p>
      <Link href="/" className="panel-rule bg-ink px-4 py-2 font-semibold text-paper">
        Volver a la última edición
      </Link>
    </main>
  );
}
