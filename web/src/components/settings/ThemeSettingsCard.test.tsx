import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ThemeSettingsCard } from "./ThemeSettingsCard";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { defaultValue?: string }) => options?.defaultValue ?? key,
  }),
}));

describe("ThemeSettingsCard", () => {
  it("renders a radiogroup with standard and liquid glass options", () => {
    const markup = renderToStaticMarkup(<ThemeSettingsCard />);

    expect(markup).toContain('role="radiogroup"');
    expect(markup).toContain('data-testid="theme-option-default"');
    expect(markup).toContain('data-testid="theme-option-liquid-glass"');
    expect(markup).toContain('role="radio"');
    expect(markup).toContain('aria-checked="true"');
    expect(markup).toContain("theme-option__preview--liquid-glass");
  });
});
