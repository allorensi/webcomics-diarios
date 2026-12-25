export function ThemeScript() {
  const code = `(() => {
    try {
      const stored = localStorage.getItem("theme");
      const light = stored === "light";
      document.documentElement.classList.toggle("light", light);
      document.documentElement.classList.toggle("dark", !light);
    } catch {}
  })();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
