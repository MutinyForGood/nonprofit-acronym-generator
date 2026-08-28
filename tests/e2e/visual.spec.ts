import { expect, test } from "@playwright/test";
import { BLOAT } from "../fixtures";

const viewports = [
  { name: "desktop-1440x900", width: 1440, height: 900 },
  { name: "tablet-768x1024", width: 768, height: 1024 },
  { name: "mobile-390x844", width: 390, height: 844 },
] as const;

for (const viewport of viewports) {
  test(`@visual ${viewport.name} landing, loading, and result`, async ({ page }, testInfo) => {
    test.skip(!process.env.VISUAL_TEST, "Run through npm run test:e2e:visual");
    await page.setViewportSize(viewport);
    await page.route("**/api/generate", async (route) => {
      const request = route.request().postDataJSON() as { cause: string; absurdityLevel: number };
      await new Promise((resolve) => setTimeout(resolve, 2_600));
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: {
            cause: request.cause,
            absurdityLevel: request.absurdityLevel,
            identity: BLOAT,
          },
        }),
      });
    });
    await page.goto("/");
    await page.screenshot({
      path: testInfo.outputPath(`${viewport.name}-landing.png`),
      fullPage: true,
    });

    if (viewport.width >= 900) {
      await page
        .getByRole("link", { name: "The Nonprofit Acronym Generator — home" })
        .hover();
      await expect(page.locator(".wordmark-reveal").first()).toHaveCSS("opacity", "1");
      await page.screenshot({
        path: testInfo.outputPath(`${viewport.name}-header-expanded.png`),
        fullPage: true,
      });
      await page.mouse.move(0, 200);
    }

    await page.getByLabel("Your cause").fill("clean water");
    await page.getByRole("button", { name: /Fund This/ }).click();
    await expect(page.locator(".loading-line")).toHaveCount(1);
    await page.waitForTimeout(1_300);
    await expect(page.locator(".loading-line")).toHaveCount(1);
    await page.screenshot({
      path: testInfo.outputPath(`${viewport.name}-loading.png`),
      fullPage: true,
    });
    await expect(page.getByRole("heading", { name: "BLOAT" })).toBeVisible();
    await page.screenshot({
      path: testInfo.outputPath(`${viewport.name}-result.png`),
      fullPage: true,
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  });
}
