import type { Page } from "@playwright/test";

export const APP_BASE = process.env.BASE_URL?.includes("recette")
  ? "/homeworks"
  : "";

export const uniqueTitle = (prefix = "E2E") =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const waitForNotify = async (
  page: Page,
  textMatch?: string | RegExp,
  timeout = 5000,
) => {
  const notification = page.locator(".notify, [role='alert']").first();
  await notification.waitFor({ state: "visible", timeout }).catch(() => undefined);
  if (textMatch) {
    const text = await notification.textContent().catch(() => "");
    return text && (typeof textMatch === "string" ? text.includes(textMatch) : textMatch.test(text));
  }
  return true;
};

/**
 * Navigate to the first resource from the home page and return its ID.
 */
export async function navigateToFirstResource(page: Page): Promise<string> {
  await page.goto(`${APP_BASE}/`);
  await page.waitForLoadState("networkidle");
  const openButtons = page.getByLabel("Ouvrir la resource");
  const count = await openButtons.count();
  if (count === 0) throw new Error("No resource found on the home page");
  for (let i = 0; i < count; i++) {
    await openButtons.nth(i).click();
    await page.waitForLoadState("networkidle");
    const match = page.url().match(/\/id\/([a-f0-9-]{36})/);
    if (match) return match[1];
    await page.goto(`${APP_BASE}/`);
    await page.waitForLoadState("networkidle");
  }
  throw new Error("Could not find a resource to open");
}
