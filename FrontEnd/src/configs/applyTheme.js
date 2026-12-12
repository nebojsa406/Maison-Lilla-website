import { basicTheme, extremeTheme, lightTheme, darkTheme } from "./configData";

export function applyTheme(vars = basicTheme) {
  const root = document.documentElement;
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(`--${key}`, value);
  });
}
