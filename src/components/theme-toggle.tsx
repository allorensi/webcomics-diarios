"use client";

export function ThemeToggle() {
  function toggle() {
    const nextLight = document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("light", nextLight);
    document.documentElement.classList.toggle("dark", !nextLight);
    localStorage.setItem("theme", nextLight ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-full border border-rule bg-card px-3 py-1.5 text-sm font-semibold text-ink-soft hover:border-accent hover:text-ink"
      aria-label="Cambiar entre modo día y modo noche"
    >
      <span className="dark:hidden">Modo noche</span>
      <span className="hidden dark:inline">Modo día</span>
    </button>
  );
}
