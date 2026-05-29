import { test, expect } from "../fixtures/app";
import {
  APP_BASE,
  navigateToFirstResource,
  uniqueTitle,
} from "../utils/helpers";

let resourceId: string;

/**
 * Navigate to notebook and open day view for a given day tab.
 */
async function goToDayView(
  page: ReturnType<typeof test["page"]>,
  day = "monday",
) {
  if (!resourceId) {
    resourceId = await navigateToFirstResource(page);
  } else {
    await page.goto(`${APP_BASE}/id/${resourceId}`);
    await page.waitForLoadState("networkidle");
  }
  await page
    .locator('[data-testid="homeworks-notebook"]')
    .waitFor({ state: "visible", timeout: 10_000 });

  await page
    .locator(`[data-testid="homeworks-button-day-${day}"]`)
    .click();
  await page.waitForLoadState("networkidle");
}

test.describe("Notebook — Vue jour", () => {
  // #11 — WF-02
  test("affiche les entrées du jour ou l'état vide", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    const dayView = page.locator('[data-testid="homeworks-day-view"]');
    const emptyDay = page.locator('[data-testid="homeworks-empty-day"]');
    await expect(dayView.or(emptyDay)).toBeVisible({ timeout: 5000 });
  });

  // #12 — WF-02
  test("bouton retour revient à la vue semaine", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    await page
      .locator('[data-testid="homeworks-button-back-week"]')
      .click();

    const weekView = page.locator('[data-testid="homeworks-week-view"]');
    const emptyWeek = page.locator('[data-testid="homeworks-empty-week"]');
    await expect(weekView.or(emptyWeek)).toBeVisible({ timeout: 5000 });
  });

  // #13 — WF-04
  test("clic sur une entrée passe en mode édition", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    const entries = page.locator('[data-testid^="homeworks-entry-"]');
    const count = await entries.count();
    if (count === 0) {
      test.skip(true, "Pas d'entrées disponibles pour tester l'édition");
      return;
    }

    const testid = await entries.first().getAttribute("data-testid");
    const entryId = testid!.replace("homeworks-entry-", "");

    // Use dispatchEvent because title span may be empty (zero-size)
    const titleInput = page.locator(
      `[data-testid="homeworks-input-title-${entryId}"]`,
    );
    if (!(await titleInput.isVisible().catch(() => false))) {
      await page
        .locator(`[data-testid="homeworks-title-${entryId}"]`)
        .dispatchEvent("click");
    }

    await expect(titleInput).toBeVisible({ timeout: 3000 });
  });

  // #14 — WF-04
  test("sauvegarde une entrée modifiée", async ({ appPage: page }) => {
    await goToDayView(page);

    const entries = page.locator('[data-testid^="homeworks-entry-"]');
    const count = await entries.count();
    if (count === 0) {
      test.skip(true, "Pas d'entrées pour tester la sauvegarde");
      return;
    }

    const testid = await entries.first().getAttribute("data-testid");
    const entryId = testid!.replace("homeworks-entry-", "");

    const titleInput = page.locator(
      `[data-testid="homeworks-input-title-${entryId}"]`,
    );
    if (!(await titleInput.isVisible().catch(() => false))) {
      await page
        .locator(`[data-testid="homeworks-title-${entryId}"]`)
        .dispatchEvent("click");
    }
    await expect(titleInput).toBeVisible({ timeout: 3000 });

    const originalTitle = await titleInput.inputValue();
    const testTitle = uniqueTitle("Matière");
    await titleInput.fill(testTitle);

    const saveButton = page.locator(
      `[data-testid="homeworks-button-save-${entryId}"]`,
    );
    await saveButton.click();
    await page.waitForLoadState("networkidle");

    // Restore original title
    if (!(await titleInput.isVisible().catch(() => false))) {
      await page
        .locator(`[data-testid="homeworks-title-${entryId}"]`)
        .dispatchEvent("click");
    }
    await expect(titleInput).toBeVisible({ timeout: 3000 });
    await titleInput.fill(originalTitle);
    await saveButton.click();
    await page.waitForLoadState("networkidle");
  });

  // #15 — WF-04
  test("annule l'édition d'une entrée", async ({ appPage: page }) => {
    await goToDayView(page);

    const entries = page.locator('[data-testid^="homeworks-entry-"]');
    const count = await entries.count();
    if (count === 0) {
      test.skip(true, "Pas d'entrées pour tester l'annulation");
      return;
    }

    const testid = await entries.first().getAttribute("data-testid");
    const entryId = testid!.replace("homeworks-entry-", "");

    const titleInput = page.locator(
      `[data-testid="homeworks-input-title-${entryId}"]`,
    );
    if (!(await titleInput.isVisible().catch(() => false))) {
      await page
        .locator(`[data-testid="homeworks-title-${entryId}"]`)
        .dispatchEvent("click");
    }
    await expect(titleInput).toBeVisible({ timeout: 3000 });

    await titleInput.fill("Temp modification");

    const cancelButton = page.locator(
      `[data-testid="homeworks-button-cancel-${entryId}"]`,
    );
    await cancelButton.click();

    await expect(titleInput).not.toBeVisible({ timeout: 3000 });
  });

  // #16 — WF-03
  test("bouton ajouter visible pour un éditeur", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    const addButton = page.locator(
      '[data-testid="homeworks-button-add-entry"]',
    );
    await expect(addButton).toBeVisible({ timeout: 5000 });
  });

  // #17 — WF-05
  test("supprime une entrée avec confirmation", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    // Add a new entry to safely delete
    const addButton = page.locator(
      '[data-testid="homeworks-button-add-entry"]',
    );
    const hasAddButton = await addButton.isVisible().catch(() => false);
    if (!hasAddButton) {
      test.skip(true, "Bouton ajouter non disponible");
      return;
    }

    await addButton.click();
    await page.waitForLoadState("networkidle");

    // Find the last entry (newly added)
    const entries = page.locator('[data-testid^="homeworks-entry-"]');
    const lastEntry = entries.last();
    const testid = await lastEntry.getAttribute("data-testid");
    const entryId = testid!.replace("homeworks-entry-", "");

    const deleteButton = page.locator(
      `[data-testid="homeworks-button-delete-${entryId}"]`,
    );
    const hasDelete = await deleteButton.isVisible().catch(() => false);
    if (!hasDelete) {
      test.skip(true, "Bouton supprimer non visible");
      return;
    }

    await deleteButton.click();

    // Confirmation modal should appear (non-recurring entry)
    const modal = page.locator("[role='dialog'], .modal");
    await expect(modal.first()).toBeVisible({ timeout: 3000 });
  });
});
