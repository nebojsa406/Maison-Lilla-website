import { extremeTheme } from "./configData";

export function applyTheme(vars = extremeTheme) {
  const root = document.documentElement;
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(`--${key}`, value);
  });
}
