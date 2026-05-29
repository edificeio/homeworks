import { test, expect } from "../fixtures/app";
import { APP_BASE, navigateToFirstResource } from "../utils/helpers";

let resourceId: string;

test.describe("Redirections — URLs legacy AngularJS", () => {
  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage();
    resourceId = await navigateToFirstResource(page);
    await page.close();
  });

  // #24 — WF-14
  test("#/view-homeworks/:id redirige vers /id/:id", async ({
    appPage: page,
  }) => {
    await page.goto(`/homeworks#/view-homeworks/${resourceId}`);
    await page.waitForLoadState("networkidle");

    await expect(page).toHaveURL(new RegExp(`/id/${resourceId}`), {
      timeout: 10_000,
    });
  });

  // #25 — WF-14
  test("#/edit-homeworks/:id redirige vers /id/:id", async ({
    appPage: page,
  }) => {
    await page.goto(`/homeworks#/edit-homeworks/${resourceId}`);
    await page.waitForLoadState("networkidle");

    await expect(page).toHaveURL(new RegExp(`/id/${resourceId}`), {
      timeout: 10_000,
    });
  });

  // #26 — WF-14
  test("#/create-homeworks redirige vers /", async ({ appPage: page }) => {
    await page.goto("/homeworks#/create-homeworks");
    await page.waitForLoadState("networkidle");

    // In dev mode redirects to /, in recette to /homeworks
    await expect(page).toHaveURL(new RegExp(`${APP_BASE}/?$`), {
      timeout: 10_000,
    });
  });
});
