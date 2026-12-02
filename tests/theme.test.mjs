import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { applyTheme, themeInitScript } from "../src/lib/theme.mjs";

function createRoot() {
  const classes = new Set();
  return {
    classList: {
      toggle(name, enabled) {
        if (enabled) classes.add(name);
        else classes.delete(name);
      },
      contains(name) {
        return classes.has(name);
      },
    },
    style: {},
  };
}

function initializeTheme(savedTheme, prefersDark) {
  const root = createRoot();
  const storage = {
    getItem: () => savedTheme,
  };

  runInNewContext(themeInitScript, {
    localStorage: storage,
    matchMedia: () => ({ matches: prefersDark }),
    document: { documentElement: root },
  });

  return root;
}

test("uses the system preference when no theme has been saved", () => {
  const darkRoot = initializeTheme(null, true);
  const lightRoot = initializeTheme(null, false);

  assert.equal(darkRoot.classList.contains("dark"), true);
  assert.equal(darkRoot.style.colorScheme, "dark");
  assert.equal(lightRoot.classList.contains("dark"), false);
  assert.equal(lightRoot.style.colorScheme, "light");
});

test("uses a saved theme instead of the system preference", () => {
  const root = initializeTheme("light", true);

  assert.equal(root.classList.contains("dark"), false);
  assert.equal(root.style.colorScheme, "light");
});

test("applies and persists a selected theme", () => {
  const root = createRoot();
  const saved = new Map();
  const storage = {
    setItem: (key, value) => saved.set(key, value),
  };

  applyTheme("dark", root, storage);

  assert.equal(root.classList.contains("dark"), true);
  assert.equal(root.style.colorScheme, "dark");
  assert.equal(saved.get("theme"), "dark");
});
