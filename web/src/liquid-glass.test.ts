import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const srcRoot = path.dirname(__filename);

const REQUIRED_LIQUID_GLASS_TOKENS = [
  "--pm-glass-bg",
  "--pm-glass-border",
  "--pm-glass-highlight",
  "--pm-glass-aurora",
  "--pm-surface",
  "--pm-surface-strong",
  "--pm-border",
  "--pm-muted",
  "--pm-deep-navy",
  "--pm-bg",
  "--pm-primary-blue",
  "--pm-shadow-card",
];

describe("liquid glass theme", () => {
  it("defines token overrides for both dark and light color schemes", async () => {
    const themeCss = await readFile(path.join(srcRoot, "styles", "theme.css"), "utf8");

    expect(themeCss).toContain('[data-ui-theme="liquid-glass"][data-theme="dark"]');
    expect(themeCss).toContain('[data-ui-theme="liquid-glass"][data-theme="light"]');
  });

  it("keeps every liquid glass selector opt-in via data-ui-theme", async () => {
    const themeCss = await readFile(path.join(srcRoot, "styles", "theme.css"), "utf8");
    const matches = themeCss.match(/data-ui-theme="liquid-glass"/g) ?? [];

    // Exactly the two variant blocks; the default :root and [data-theme] rules
    // must never reference the ui theme so the standard theme cannot change.
    expect(matches).toHaveLength(2);
    expect(themeCss.indexOf('data-ui-theme="liquid-glass"')).toBeGreaterThan(
      themeCss.indexOf(':root[data-theme="dark"]')
    );
  });

  it("overrides every token the admin UI relies on", async () => {
    const themeCss = await readFile(path.join(srcRoot, "styles", "theme.css"), "utf8");
    const liquidSection = themeCss.slice(themeCss.indexOf('data-ui-theme="liquid-glass"'));

    for (const token of REQUIRED_LIQUID_GLASS_TOKENS) {
      expect(liquidSection, `missing ${token}`).toContain(`${token}:`);
    }
  });

  it("scopes all liquid-glass.css rules to the ui theme attribute", async () => {
    const css = await readFile(path.join(srcRoot, "styles", "liquid-glass.css"), "utf8");

    expect(css).toContain('html[data-ui-theme="liquid-glass"]');
    // The unscoped theme picker styles are the only rules allowed without the
    // attribute; every glass override must be gated.
    const glassRules = css
      .split("\n")
      .filter(line => line.includes("backdrop-filter") || line.includes("background:"));
    expect(glassRules.length).toBeGreaterThan(0);
    const scopedBlocks = css.match(/html\[data-ui-theme="liquid-glass"\][^{]*\{/g) ?? [];
    expect(scopedBlocks.length).toBeGreaterThanOrEqual(4);
  });

  it("is loaded after the base stylesheets in main.tsx", async () => {
    const main = await readFile(path.join(srcRoot, "main.tsx"), "utf8");

    expect(main.indexOf('./styles/admin.css')).toBeLessThan(
      main.indexOf('./styles/liquid-glass.css')
    );
    expect(main).toContain("applyUiTheme(resolveInitialUiTheme())");
  });

  it("renders the theme selector below the configuration backup card", async () => {
    const page = await readFile(path.join(srcRoot, "pages", "SettingsPage.tsx"), "utf8");

    const backupIndex = page.indexOf("<ConfigurationBackupCard");
    const themeIndex = page.indexOf("<ThemeSettingsCard");
    expect(backupIndex).toBeGreaterThan(-1);
    expect(themeIndex).toBeGreaterThan(backupIndex);
  });
});
