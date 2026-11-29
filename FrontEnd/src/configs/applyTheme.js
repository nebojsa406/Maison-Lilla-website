import { configData } from "./configData";

export function applyTheme(vars = configData.theme) {
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, value]) => {
        root.style.setProperty(`--${key}`, value);
    })
}