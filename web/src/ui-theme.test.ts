import { afterEach, describe, expect, it, vi } from "vitest";
import {
  UI_THEME_STORAGE_KEY,
  applyUiTheme,
  isUiTheme,
  resolveInitialUiTheme,
  saveUiTheme,
  uiThemes,
} from "./theme";

describe("ui theme", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("isUiTheme", () => {
    it("returns true for supported ui themes", () => {
      expect(isUiTheme("default")).toBe(true);
      expect(isUiTheme("liquid-glass")).toBe(true);
    });

    it("returns false for invalid ui themes", () => {
      expect(isUiTheme("dark")).toBe(false);
      expect(isUiTheme("liquid_glass")).toBe(false);
      expect(isUiTheme("")).toBe(false);
    });
  });

  describe("uiThemes", () => {
    it("keeps default as the first option so it remains the fallback", () => {
      expect(uiThemes[0]).toBe("default");
      expect(uiThemes).toContain("liquid-glass");
    });
  });

  describe("resolveInitialUiTheme", () => {
    it("returns stored ui theme when valid", () => {
      const getItem = vi.fn((key: string) =>
        key === UI_THEME_STORAGE_KEY ? "liquid-glass" : null
      );
      vi.stubGlobal("window", { localStorage: { getItem } });

      expect(resolveInitialUiTheme()).toBe("liquid-glass");
    });

    it("falls back to default when storage is missing or invalid", () => {
      const getItem = vi.fn().mockReturnValue("neon");
      vi.stubGlobal("window", { localStorage: { getItem } });

      expect(resolveInitialUiTheme()).toBe("default");
    });

    it("returns default when window is unavailable", () => {
      vi.stubGlobal("window", undefined);
      expect(resolveInitialUiTheme()).toBe("default");
    });
  });

  describe("applyUiTheme", () => {
    it("applies ui theme to document element without touching color scheme", () => {
      const dataset: Record<string, string> = { theme: "dark" };
      const style = { colorScheme: "dark" };
      vi.stubGlobal("document", { documentElement: { dataset, style } });

      applyUiTheme("liquid-glass");
      expect(dataset.uiTheme).toBe("liquid-glass");
      expect(dataset.theme).toBe("dark");
      expect(style.colorScheme).toBe("dark");
    });
  });

  describe("saveUiTheme", () => {
    it("persists ui theme and applies it", () => {
      const setItem = vi.fn();
      vi.stubGlobal("window", { localStorage: { setItem } });
      const dataset: Record<string, string> = {};
      vi.stubGlobal("document", { documentElement: { dataset } });

      saveUiTheme("liquid-glass");
      expect(setItem).toHaveBeenCalledWith(UI_THEME_STORAGE_KEY, "liquid-glass");
      expect(dataset.uiTheme).toBe("liquid-glass");
    });
  });
});
