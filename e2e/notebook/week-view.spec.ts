import { test, expect } from "../fixtures/app";
import { APP_BASE, navigateToFirstResource } from "../utils/helpers";

let resourceId: string;

test.describe("Notebook — Vue semaine", () => {
  test.beforeEach(async ({ appPage: page }) => {
    if (!resourceId) {
      resourceId = await navigateToFirstResource(page);
    } else {
      await page.goto(`${APP_BASE}/id/${resourceId}`);
      await page.waitForLoadState("networkidle");
    }
    await page
      .locator('[data-testid="homeworks-notebook"]')
      .waitFor({ state: "visible", timeout: 10_000 });
  });

  // #2 — WF-02
  test("affiche la vue semaine ou l'état vide", async ({ appPage: page }) => {
    const weekView = page.locator('[data-testid="homeworks-week-view"]');
    const emptyWeek = page.locator('[data-testid="homeworks-empty-week"]');
    await expect(weekView.or(emptyWeek)).toBeVisible({ timeout: 5000 });
  });

  // #3 — WF-02
  test('affiche le label "Semaine du X au Y"', async ({ appPage: page }) => {
    const weekLabel = page.locator('[data-testid="homeworks-label-week"]');
    await expect(weekLabel).toBeVisible();
    await expect(weekLabel).toHaveText(/Semaine du/);
  });

  // #4 — WF-02
  test("affiche les 6 onglets jours dans le sidebar", async ({
    appPage: page,
  }) => {
    const days = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];
    for (const day of days) {
      await expect(
        page.locator(`[data-testid="homeworks-button-day-${day}"]`),
      ).toBeVisible();
    }
  });

  // #5 — WF-02
  test("affiche les metadata du cahier", async ({ appPage: page }) => {
    await expect(
      page.locator('[data-testid="homeworks-metadata"]'),
    ).toBeVisible({ timeout: 5000 });
  });

  // #6 — WF-02
  test("navigue à la semaine précédente", async ({ appPage: page }) => {
    const weekLabel = page.locator('[data-testid="homeworks-label-week"]');
    const initialText = await weekLabel.textContent();

    await page
      .locator('[data-testid="homeworks-button-prev-week"]')
      .click();
    await page.waitForLoadState("networkidle");

    const newText = await weekLabel.textContent();
    expect(newText).not.toBe(initialText);
  });

  // #7 — WF-02
  test("navigue à la semaine suivante", async ({ appPage: page }) => {
    const weekLabel = page.locator('[data-testid="homeworks-label-week"]');
    const initialText = await weekLabel.textContent();

    await page
      .locator('[data-testid="homeworks-button-next-week"]')
      .click();
    await page.waitForLoadState("networkidle");

    const newText = await weekLabel.textContent();
    expect(newText).not.toBe(initialText);
  });

  // #8 — WF-02
  test("clic sur un onglet jour ouvre la vue jour", async ({
    appPage: page,
  }) => {
    await page
      .locator('[data-testid="homeworks-button-day-monday"]')
      .click();
    await page.waitForLoadState("networkidle");

    const dayView = page.locator('[data-testid="homeworks-day-view"]');
    const emptyDay = page.locator('[data-testid="homeworks-empty-day"]');
    await expect(dayView.or(emptyDay)).toBeVisible({ timeout: 5000 });
  });

  // #9 — WF-02
  test("clic sur SEMAINE revient à la vue semaine", async ({
    appPage: page,
  }) => {
    // Go to day view first
    await page
      .locator('[data-testid="homeworks-button-day-monday"]')
      .click();
    await page.waitForLoadState("networkidle");

    // Click week tab
    await page
      .locator('[data-testid="homeworks-button-week-tab"]')
      .click();
    await page.waitForLoadState("networkidle");

    const weekView = page.locator('[data-testid="homeworks-week-view"]');
    const emptyWeek = page.locator('[data-testid="homeworks-empty-week"]');
    await expect(weekView.or(emptyWeek)).toBeVisible({ timeout: 5000 });
  });

  // #10 — WF-02
  test("bouton retour revient à la vue semaine depuis la vue jour", async ({
    appPage: page,
  }) => {
    await page
      .locator('[data-testid="homeworks-button-day-monday"]')
      .click();
    await page.waitForLoadState("networkidle");

    await page
      .locator('[data-testid="homeworks-button-back-week"]')
      .click();

    const weekView = page.locator('[data-testid="homeworks-week-view"]');
    const emptyWeek = page.locator('[data-testid="homeworks-empty-week"]');
    await expect(weekView.or(emptyWeek)).toBeVisible({ timeout: 5000 });
  });
});
