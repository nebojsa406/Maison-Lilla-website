import { lightTheme } from "./configData";

export function applyTheme(vars = lightTheme) {
  const root = document.documentElement;
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(`--${key}`, value);
  });
}
