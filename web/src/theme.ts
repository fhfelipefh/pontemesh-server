export const THEME_STORAGE_KEY = "pontemesh.theme";

export const themes = ["light", "dark"] as const;

export type ThemePreference = (typeof themes)[number];

export function isThemePreference(value: string): value is ThemePreference {
  return themes.includes(value as ThemePreference);
}

export function resolveInitialTheme(): ThemePreference {
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (storedTheme && isThemePreference(storedTheme)) {
    return storedTheme;
  }

  if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }

  return "light";
}

export function applyTheme(theme: ThemePreference): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function saveTheme(theme: ThemePreference): void {
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  applyTheme(theme);
}

export const UI_THEME_STORAGE_KEY = "pontemesh.ui-theme";

export const uiThemes = ["default", "liquid-glass"] as const;

export type UiTheme = (typeof uiThemes)[number];

export function isUiTheme(value: string): value is UiTheme {
  return uiThemes.includes(value as UiTheme);
}

export function resolveInitialUiTheme(): UiTheme {
  if (typeof window === "undefined") {
    return "default";
  }
  const storedTheme = window.localStorage.getItem(UI_THEME_STORAGE_KEY);
  if (storedTheme && isUiTheme(storedTheme)) {
    return storedTheme;
  }
  return "default";
}

export function applyUiTheme(theme: UiTheme): void {
  if (typeof document === "undefined") {
    return;
  }
  document.documentElement.dataset.uiTheme = theme;
}

export function saveUiTheme(theme: UiTheme): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(UI_THEME_STORAGE_KEY, theme);
  }
  applyUiTheme(theme);
}
