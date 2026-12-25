"use client";

export function ThemeToggle() {
  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="panel-rule bg-card px-3 py-1.5 text-sm font-semibold tracking-wide hover:bg-paper-2"
      aria-label="Cambiar entre modo día y modo noche"
    >
      <span className="dark:hidden">Modo noche</span>
      <span className="hidden dark:inline">Modo día</span>
    </button>
  );
}
