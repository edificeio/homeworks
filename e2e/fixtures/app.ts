import { test as base, expect } from "@playwright/test";
import * as path from "path";
import { APP_BASE } from "../utils/helpers";

export const test = base.extend<{ appPage: ReturnType<(typeof base)["page"]> }>(
  {
    appPage: async ({ page }, use) => {
      await page.goto(`${APP_BASE}/`);
      await use(page);
    },
  },
);

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 120);

test.afterEach(async ({ appPage: page }, testInfo) => {
  if (testInfo.project.name !== "screenshots") return;
  if (testInfo.status === "skipped") return;

  const specDir = path.dirname(testInfo.file);
  const specBase = path.basename(testInfo.file, path.extname(testInfo.file));
  const safeTitle = slugify(testInfo.title);
  const line = testInfo.location?.line ?? 0;
  const target = path.join(specDir, `${specBase}__L${line}__${safeTitle}.png`);

  await page.waitForLoadState("networkidle").catch(() => undefined);
  await page.screenshot({ path: target, fullPage: true });
});

export { expect };
