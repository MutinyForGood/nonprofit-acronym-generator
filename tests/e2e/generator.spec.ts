import { expect, test, type Page, type Route } from "@playwright/test";
import { BLOAT } from "../fixtures";

function publicPayload(cause: string, absurdityLevel: number, identity = BLOAT) {
  return { data: { cause, absurdityLevel, identity } };
}

async function mockSuccess(page: Page, delayMs = 250) {
  const requests: Array<Record<string, unknown>> = [];
  await page.route("**/api/generate", async (route) => {
    requests.push(route.request().postDataJSON());
    if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
    const body = requests.at(-1) as { cause: string; absurdityLevel: number };
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(publicPayload(body.cause, body.absurdityLevel)),
    });
  });
  return requests;
}

test("landing is focused and empty input uses in-voice validation", async ({ page }) => {
  await page.goto("/");
  const cause = page.getByLabel("Your cause");

  await expect(page.getByRole("link", { name: /A Mutiny initiative/ })).toHaveAttribute(
    "href",
    "https://www.mutinyforgood.com",
  );

  await expect(page.getByText("Try:", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /More crises/ })).toHaveCount(0);
  await expect(page.getByText(/entirely unrestricted initiative/i)).toHaveCount(0);
  await expect(page.getByText(/general operating support/i)).toHaveCount(0);

  await page.getByRole("button", { name: /Fund This/ }).click();
  await expect(page.getByText("Please identify at least one urgent unmet need.")).toBeVisible();
  await expect(cause).toHaveAttribute("aria-invalid", "true");
});

test("custom generation starts at full absurdity and resets cleanly", async ({ page }) => {
  const requests = await mockSuccess(page);
  await page.goto("/");

  await page.getByLabel("Your cause").fill("urban tree canopy");
  await page.getByRole("button", { name: /Fund This/ }).click();
  await expect(page.getByRole("heading", { name: /Building an initiative/ })).toBeVisible();
  await expect(page.locator(".loading-line")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "BLOAT" })).toBeVisible();
  await expect(page.getByText(BLOAT.expandedName)).toBeVisible();
  await expect(page.getByText(BLOAT.missionStatement)).toBeVisible();
  await expect(page.getByText(BLOAT.flourish.value)).toBeVisible();
  await expect(page.getByText(/Initiative brief/i)).toHaveCount(0);
  await expect(page.getByText(/Absurdity level/i)).toHaveCount(0);

  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({
    cause: "urban tree canopy",
    absurdityLevel: 3,
    previousAcronyms: [],
  });

  await page.getByRole("button", { name: /Launch Another Nonprofit/ }).click();
  await expect(page.getByLabel("Your cause")).toHaveValue("");
  await page.getByLabel("Your cause").fill("community gardens");
  await page.getByRole("button", { name: /Fund This/ }).click();
  await expect(page.getByRole("heading", { name: "BLOAT" })).toBeVisible();
  expect(requests).toHaveLength(2);
  expect(requests[1]).toMatchObject({
    cause: "community gardens",
    absurdityLevel: 3,
    previousAcronyms: ["BLOAT"],
  });
});

test("loading messages replace one another instead of accumulating", async ({ page }) => {
  await mockSuccess(page, 4_800);
  await page.goto("/");
  await page.getByLabel("Your cause").fill("community fridges");
  await page.getByRole("button", { name: /Fund This/ }).click();

  const activeLine = page.locator(".loading-line");
  await expect(activeLine).toHaveCount(1);
  const firstMessage = await activeLine.locator("span").last().textContent();
  expect(firstMessage).toBeTruthy();
  await expect(activeLine.locator("span").last()).not.toHaveText(firstMessage ?? "", {
    timeout: 3_000,
  });
  await expect(activeLine).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "BLOAT" })).toBeVisible();
});

test("rapid duplicate submission produces one request", async ({ page }) => {
  const requests = await mockSuccess(page, 450);
  await page.goto("/");
  await page.getByLabel("Your cause").fill("public libraries");
  await page.getByRole("button", { name: /Fund This/ }).dblclick();
  await expect(page.getByRole("heading", { name: "BLOAT" })).toBeVisible();
  expect(requests).toHaveLength(1);
});

test("API error is retryable in the site voice", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/generate", async (route: Route) => {
    calls += 1;
    if (calls === 1) {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "UNAVAILABLE",
            message:
              "We were unable to establish measurable outcomes. This has never stopped us before.",
            retryable: true,
          },
        }),
      });
      return;
    }
    const request = route.request().postDataJSON() as { cause: string; absurdityLevel: number };
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(publicPayload(request.cause, request.absurdityLevel)),
    });
  });

  await page.goto("/");
  await page.getByLabel("Your cause").fill("maternal health");
  await page.getByRole("button", { name: /Fund This/ }).click();
  await expect(page.getByRole("heading", { name: /unable to establish measurable outcomes/ })).toBeVisible();
  await page.getByRole("button", { name: /Revisit the strategic framework/ }).click();
  await expect(page.getByRole("heading", { name: "BLOAT" })).toBeVisible();
  expect(calls).toBe(2);
});

test("reset aborts an in-flight request and ignores stale success", async ({ page }) => {
  await page.route("**/api/generate", async (route) => {
    const request = route.request().postDataJSON() as { cause: string; absurdityLevel: number };
    await new Promise((resolve) => setTimeout(resolve, 700));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(publicPayload(request.cause, request.absurdityLevel)),
    }).catch(() => undefined);
  });
  await page.goto("/");
  await page.getByLabel("Your cause").fill("youth sports");
  await page.getByRole("button", { name: /Fund This/ }).click();
  await page.getByRole("button", { name: "Withdraw the proposal" }).click();
  await expect(page.getByLabel("Your cause")).toBeVisible();
  await page.waitForTimeout(800);
  await expect(page.getByRole("heading", { name: "BLOAT" })).toHaveCount(0);
});

test("keyboard order reaches the cause and primary action", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "The Nonprofit Acronym Generator — home" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /A Mutiny initiative/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Your cause")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /Fund This/ })).toBeFocused();
});

test("centered N.A.G. wordmark unravels on desktop hover", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const wordmark = page.getByRole("link", {
    name: "The Nonprofit Acronym Generator — home",
  });
  const compactBox = await wordmark.boundingBox();
  expect(compactBox).not.toBeNull();
  expect(Math.abs((compactBox?.x ?? 0) + (compactBox?.width ?? 0) / 2 - 720)).toBeLessThan(2);

  await wordmark.hover();
  await expect(page.locator(".wordmark-reveal").first()).toHaveCSS("opacity", "1");
  const expandedBox = await wordmark.boundingBox();
  expect((expandedBox?.width ?? 0)).toBeGreaterThan((compactBox?.width ?? 0) * 3);
  expect(Math.abs((expandedBox?.x ?? 0) + (expandedBox?.width ?? 0) / 2 - 720)).toBeLessThan(2);
});

test("320px mobile has no horizontal overflow before or after generation", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await mockSuccess(page, 0);
  await page.goto("/");
  const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await noOverflow()).toBe(true);
  await page.getByLabel("Your cause").fill("affordable housing");
  await page.getByRole("button", { name: /Fund This/ }).click();
  await expect(page.getByRole("heading", { name: "BLOAT" })).toBeVisible();
  expect(await noOverflow()).toBe(true);
});
