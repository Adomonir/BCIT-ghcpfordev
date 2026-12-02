export const themeInitScript = `(() => {
  let theme;

  try {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      theme = savedTheme;
    }
  } catch {}

  if (!theme) {
    theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
})();`;

export function applyTheme(theme, root, storage) {
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;

  try {
    storage.setItem("theme", theme);
  } catch {}
}
