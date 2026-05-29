import { test, expect } from "../fixtures/app";

// #1 — WF-01, WF-11, WF-12, WF-13
test.describe("Library — Explorer smoke test", () => {
  test("route accessible et Explorer monté", async ({ appPage: page }) => {
    const heading = page.getByRole("heading", {
      name: "Carnet d'activités",
      level: 1,
    });
    await expect(heading).toBeVisible({ timeout: 10_000 });
  });
});
