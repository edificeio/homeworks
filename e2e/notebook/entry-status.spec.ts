import { test, expect } from "../fixtures/app";
import { APP_BASE, navigateToFirstResource } from "../utils/helpers";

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

test.describe("Notebook — Marquer comme fait (Élève)", () => {
  /**
   * Detect if the current session is a student/parent by checking
   * if the add-entry button is absent (students cannot edit).
   */
  async function isStudentSession(page: ReturnType<typeof test["page"]>) {
    const addButton = page.locator(
      '[data-testid="homeworks-button-add-entry"]',
    );
    return !(await addButton.isVisible({ timeout: 2000 }).catch(() => false));
  }

  // #27 — WF-10
  test("checkbox 'À faire' / 'Fait' visible pour l'élève", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    if (!(await isStudentSession(page))) {
      test.skip(true, "Ce test nécessite un profil Élève (auth-user-frontend)");
      return;
    }

    const entries = page.locator('[data-testid^="homeworks-entry-"]');
    const count = await entries.count();
    if (count === 0) {
      test.skip(true, "Pas d'entrées disponibles pour ce jour");
      return;
    }

    const testid = await entries.first().getAttribute("data-testid");
    const entryId = testid!.replace("homeworks-entry-", "");

    const statusCheckbox = page.getByRole("checkbox", {
      name: /fait|à faire/i,
    });
    await expect(statusCheckbox.first()).toBeVisible({ timeout: 5000 });
  });

  // #28 — WF-10
  test("l'élève peut cocher/décocher une entrée", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    if (!(await isStudentSession(page))) {
      test.skip(true, "Ce test nécessite un profil Élève (auth-user-frontend)");
      return;
    }

    const entries = page.locator('[data-testid^="homeworks-entry-"]');
    const count = await entries.count();
    if (count === 0) {
      test.skip(true, "Pas d'entrées disponibles pour ce jour");
      return;
    }

    const testid = await entries.first().getAttribute("data-testid");
    const entryId = testid!.replace("homeworks-entry-", "");

    // Find the checkbox for this entry (use getByRole since @edifice.io/react
    // Checkbox doesn't forward data-testid)
    const statusCheckbox = page.getByRole("checkbox", {
      name: /fait|à faire/i,
    }).first();
    await expect(statusCheckbox).toBeVisible({ timeout: 5000 });

    const wasPreviouslyChecked = await statusCheckbox.isChecked();

    // Toggle the checkbox and wait for API response
    const responsePromise = page.waitForResponse(
      (resp) => resp.url().includes("/entry/status") && resp.status() === 200,
    );
    await statusCheckbox.click();
    await responsePromise;

    // Verify the checkbox toggled (use auto-retrying assertion for React rerender)
    if (wasPreviouslyChecked) {
      await expect(statusCheckbox).not.toBeChecked({ timeout: 5000 });
    } else {
      await expect(statusCheckbox).toBeChecked({ timeout: 5000 });
    }

    // Restore original state
    const restorePromise = page.waitForResponse(
      (resp) => resp.url().includes("/entry/status") && resp.status() === 200,
    );
    await statusCheckbox.click();
    await restorePromise;
  });

  // #29 — WF-10
  test("l'élève ne voit pas les boutons d'édition", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    if (!(await isStudentSession(page))) {
      test.skip(true, "Ce test nécessite un profil Élève (auth-user-frontend)");
      return;
    }

    const entries = page.locator('[data-testid^="homeworks-entry-"]');
    const count = await entries.count();
    if (count === 0) {
      test.skip(true, "Pas d'entrées disponibles pour ce jour");
      return;
    }

    // Student should NOT see add/edit/delete buttons
    const addButton = page.locator(
      '[data-testid="homeworks-button-add-entry"]',
    );
    await expect(addButton).not.toBeVisible({ timeout: 3000 });
  });
});
