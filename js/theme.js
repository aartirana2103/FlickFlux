import { themeToggle } from "./dom.js";
import { createIcon } from "./icons.js";

function initializeTheme() {
  let savedTheme = "dark";

  try {
    savedTheme = localStorage.getItem("flickflux-theme") || "dark";
  } catch (error) {
    console.error("Unable to read saved theme:", error.message);
  }

  applyTheme(savedTheme, false);
}

function applyTheme(theme, savePreference = true) {
  const selectedTheme = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = selectedTheme;

  const isLightTheme = selectedTheme === "light";
  themeToggle.replaceChildren(
    createIcon(isLightTheme ? "moon" : "sun"),
    isLightTheme ? "Dark Mode" : "Light Mode",
  );
  themeToggle.setAttribute("aria-pressed", String(isLightTheme));

  // Keep the browser's UI theme in sync with the selected page theme.
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", isLightTheme ? "#f5f0e6" : "#080807");

  if (savePreference) {
    try {
      localStorage.setItem("flickflux-theme", selectedTheme);
    } catch (error) {
      console.error("Unable to save theme preference:", error.message);
    }
  }
}

export function initTheme() {
  initializeTheme();

  themeToggle.addEventListener("click", function () {
    const currentTheme = document.documentElement.dataset.theme || "dark";
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });
}
