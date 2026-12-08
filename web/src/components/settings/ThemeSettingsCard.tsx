import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Palette } from "lucide-react";
import {
  UiTheme,
  resolveInitialUiTheme,
  saveUiTheme,
  uiThemes,
} from "../../theme";
import { SettingsSection } from "./SettingsSection";

export function ThemeSettingsCard() {
  const { t } = useTranslation();
  const [uiTheme, setUiTheme] = useState<UiTheme>(() => resolveInitialUiTheme());

  function selectTheme(theme: UiTheme) {
    setUiTheme(theme);
    saveUiTheme(theme);
  }

  return (
    <SettingsSection
      className="settings-card--wide"
      title={t("setup.settings.theme.title")}
      description={t("setup.settings.theme.description")}
      icon={<Palette size={20} />}
    >
      <div
        className="theme-options"
        role="radiogroup"
        aria-label={t("setup.settings.theme.title")}
      >
        {uiThemes.map(theme => (
          <button
            key={theme}
            type="button"
            role="radio"
            aria-checked={uiTheme === theme}
            data-testid={`theme-option-${theme}`}
            className="theme-option"
            onClick={() => selectTheme(theme)}
          >
            <span
              className={`theme-option__preview theme-option__preview--${theme}`}
              aria-hidden="true"
            />
            <span className="theme-option__text">
              <strong>
                {theme === "default"
                  ? t("setup.settings.theme.standard")
                  : t("setup.settings.theme.liquidGlass")}
              </strong>
              <small>
                {theme === "default"
                  ? t("setup.settings.theme.standardDescription")
                  : t("setup.settings.theme.liquidGlassDescription")}
              </small>
            </span>
          </button>
        ))}
      </div>
    </SettingsSection>
  );
}
