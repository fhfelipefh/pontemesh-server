import { expect, test } from "@playwright/test";
import { installAdminApiFixtures } from "./helpers/adminApiFixtures";

test("switching to liquid glass restyles the console without breaking the settings UI", async ({ page }) => {
  await installAdminApiFixtures(page);
  await page.goto("/settings");

  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-ui-theme", "default");

  const settingsCards = page.locator(".settings-card");
  const cardCount = await settingsCards.count();
  expect(cardCount).toBeGreaterThan(3);

  await page.getByTestId("theme-option-liquid-glass").click();
  await expect(html).toHaveAttribute("data-ui-theme", "liquid-glass");
  await expect(html).toHaveAttribute("data-theme", /^(light|dark)$/);

  // Every settings card must remain visible and laid out after the switch.
  for (let index = 0; index < cardCount; index += 1) {
    await expect(settingsCards.nth(index)).toBeVisible();
  }
  await expect(page.getByTestId("theme-option-liquid-glass")).toHaveAttribute("aria-checked", "true");

  // The choice persists across reloads.
  await page.reload();
  await expect(html).toHaveAttribute("data-ui-theme", "liquid-glass");
  await expect(settingsCards.first()).toBeVisible();

  await page.getByTestId("theme-option-default").click();
  await expect(html).toHaveAttribute("data-ui-theme", "default");
  await expect(settingsCards.first()).toBeVisible();
});
