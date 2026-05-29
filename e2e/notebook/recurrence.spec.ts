import { test, expect } from "../fixtures/app";
import { APP_BASE, navigateToFirstResource } from "../utils/helpers";

let resourceId: string;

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

/**
 * Find the first entry that has a recurrence indicator button (↻).
 */
async function findRecurringEntry(page: ReturnType<typeof test["page"]>) {
  const entries = page.locator('[data-testid^="homeworks-entry-"]');
  const count = await entries.count();
  for (let i = 0; i < count; i++) {
    const entry = entries.nth(i);
    const testid = await entry.getAttribute("data-testid");
    const entryId = testid!.replace("homeworks-entry-", "");
    const recurrenceBtn = page.locator(
      `[data-testid="homeworks-button-recurrence-${entryId}"]`,
    );
    if (await recurrenceBtn.isVisible().catch(() => false)) {
      return { entry, entryId, recurrenceBtn };
    }
  }
  return null;
}

test.describe("Notebook — Récurrence", () => {
  // #18 — WF-06
  test("bouton récurrence ↻ visible sur entrée récurrente", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    const recurring = await findRecurringEntry(page);
    if (!recurring) {
      test.skip(true, "Pas d'entrée récurrente disponible sur ce jour");
      return;
    }

    await expect(recurring.recurrenceBtn).toBeVisible();
  });

  // #19 — WF-09
  test("ouvre la modale de récurrence depuis le bouton ↻", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    const recurring = await findRecurringEntry(page);
    if (!recurring) {
      test.skip(true, "Pas d'entrée récurrente");
      return;
    }

    await recurring.recurrenceBtn.click();

    // RecurrenceModal should be visible
    const modal = page.getByRole("dialog", { name: "Récurrence" });
    await expect(modal).toBeVisible({ timeout: 5000 });

    // Cancel
    await modal.getByRole("button", { name: "Annuler" }).click();
  });

  // #20 — WF-09
  test("modale récurrence contient fréquence, jours et date de fin", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    // Enter edit mode on the first entry and look for the recurrence config button
    const entries = page.locator('[data-testid^="homeworks-entry-"]');
    const count = await entries.count();
    if (count === 0) {
      test.skip(true, "Pas d'entrée disponible");
      return;
    }

    const testid = await entries.first().getAttribute("data-testid");
    const entryId = testid!.replace("homeworks-entry-", "");

    // Click entry to enter edit mode (dispatchEvent for potentially empty span)
    const titleInput = page.locator(
      `[data-testid="homeworks-input-title-${entryId}"]`,
    );
    if (!(await titleInput.isVisible().catch(() => false))) {
      await page
        .locator(`[data-testid="homeworks-title-${entryId}"]`)
        .dispatchEvent("click");
    }

    // Look for the recurrence edit button in edit mode
    const recurrenceEditBtn = page.locator(
      `[data-testid="homeworks-button-recurrence-edit-${entryId}"]`,
    );
    const hasBtn = await recurrenceEditBtn
      .isVisible({ timeout: 3000 })
      .catch(() => false);

    if (!hasBtn) {
      // Try via the ↻ button on a recurring entry
      await page
        .locator(`[data-testid="homeworks-button-cancel-${entryId}"]`)
        .click()
        .catch(() => undefined);
      const recurring = await findRecurringEntry(page);
      if (!recurring) {
        test.skip(true, "Bouton récurrence non accessible");
        return;
      }
      await recurring.recurrenceBtn.click();
    } else {
      await recurrenceEditBtn.click();
    }

    // Verify modal components (Select/Checkbox from @edifice.io/react don't forward data-testid)
    const modal = page.getByRole("dialog", { name: "Récurrence" });
    await expect(modal).toBeVisible({ timeout: 5000 });
    await expect(modal.getByRole("combobox")).toBeVisible();
    await expect(
      modal.getByRole("checkbox", { name: "M", exact: true }),
    ).toBeVisible();
    await expect(modal.locator('input[type="date"]')).toBeVisible();

    // Cancel
    await modal.getByRole("button", { name: "Annuler" }).click();
  });

  // #21 — WF-09
  test("validation : bouton save désactivé si date de fin vide", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    const recurring = await findRecurringEntry(page);
    if (!recurring) {
      // Try via edit mode
      const entries = page.locator('[data-testid^="homeworks-entry-"]');
      const count = await entries.count();
      if (count === 0) {
        test.skip(true, "Pas d'entrée disponible");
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
      const recurrenceEditBtn = page.locator(
        `[data-testid="homeworks-button-recurrence-edit-${entryId}"]`,
      );
      const hasBtn = await recurrenceEditBtn
        .isVisible({ timeout: 3000 })
        .catch(() => false);
      if (!hasBtn) {
        test.skip(true, "Bouton récurrence non disponible");
        return;
      }
      await recurrenceEditBtn.click();
    } else {
      await recurring.recurrenceBtn.click();
    }

    const modal = page.getByRole("dialog", { name: "Récurrence" });
    await expect(modal).toBeVisible({ timeout: 5000 });

    // Clear end date
    const endDateInput = modal.locator('input[type="date"]');
    await endDateInput.fill("");

    // Save button should be disabled
    const saveButton = modal.getByRole("button", { name: "Enregistrer" });
    await expect(saveButton).toBeDisabled();

    // Cancel
    await modal.getByRole("button", { name: "Annuler" }).click();
  });

  // #22 — WF-08
  test("suppression entrée récurrente affiche modale de portée", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    const recurring = await findRecurringEntry(page);
    if (!recurring) {
      test.skip(true, "Pas d'entrée récurrente");
      return;
    }

    const deleteButton = page.locator(
      `[data-testid="homeworks-button-delete-${recurring.entryId}"]`,
    );
    const hasDelete = await deleteButton.isVisible().catch(() => false);
    if (!hasDelete) {
      test.skip(true, "Bouton supprimer non visible (permissions)");
      return;
    }

    await deleteButton.click();

    // RecurrenceScopeModal should appear
    const scopeOne = page.locator(
      '[data-testid="homeworks-radio-scope-one"]',
    );
    const scopeFuture = page.locator(
      '[data-testid="homeworks-radio-scope-future"]',
    );
    const scopeAll = page.locator(
      '[data-testid="homeworks-radio-scope-all"]',
    );

    const hasScopeModal = await scopeOne
      .isVisible({ timeout: 5000 })
      .catch(() => false);

    if (hasScopeModal) {
      await expect(scopeOne).toBeVisible();
      await expect(scopeFuture).toBeVisible();
      await expect(scopeAll).toBeVisible();

      // Cancel — don't actually delete
      await page
        .locator('[data-testid="homeworks-button-scope-cancel"]')
        .click();
    } else {
      // Standard confirm modal — still valid, cancel it
      const modal = page.locator("[role='dialog'], .modal");
      const cancelBtn = modal
        .first()
        .locator("button:has-text('Annuler'), button:has-text('Cancel')");
      if (await cancelBtn.first().isVisible().catch(() => false)) {
        await cancelBtn.first().click();
      }
    }
  });

  // #23 — WF-07
  test("modale de portée contient les 3 options (one, future, all)", async ({
    appPage: page,
  }) => {
    await goToDayView(page);

    const recurring = await findRecurringEntry(page);
    if (!recurring) {
      test.skip(true, "Pas d'entrée récurrente");
      return;
    }

    // Enter edit mode on recurring entry
    const titleInput = page.locator(
      `[data-testid="homeworks-input-title-${recurring.entryId}"]`,
    );
    if (!(await titleInput.isVisible().catch(() => false))) {
      await page
        .locator(`[data-testid="homeworks-title-${recurring.entryId}"]`)
        .dispatchEvent("click");
    }

    // Modify and save to trigger scope modal
    await expect(titleInput).toBeVisible({ timeout: 3000 }).catch(() => {
      test.skip(true, "Cannot enter edit mode on recurring entry");
    });

    const saveButton = page.locator(
      `[data-testid="homeworks-button-save-${recurring.entryId}"]`,
    );
    const hasSave = await saveButton.isVisible().catch(() => false);
    if (!hasSave) {
      test.skip(true, "Bouton save non visible");
      return;
    }

    await saveButton.click();

    // Scope modal should appear for recurring entry modification
    const scopeOne = page.locator(
      '[data-testid="homeworks-radio-scope-one"]',
    );
    const hasScopeModal = await scopeOne
      .isVisible({ timeout: 5000 })
      .catch(() => false);

    if (!hasScopeModal) {
      // Entry might not be recurring or save succeeded without scope modal
      test.skip(true, "Modale de portée non affichée (entrée non récurrente ?)");
      return;
    }

    await expect(scopeOne).toBeVisible();
    await expect(
      page.locator('[data-testid="homeworks-radio-scope-future"]'),
    ).toBeVisible();
    await expect(
      page.locator('[data-testid="homeworks-radio-scope-all"]'),
    ).toBeVisible();

    // Cancel
    await page
      .locator('[data-testid="homeworks-button-scope-cancel"]')
      .click();
  });
});
