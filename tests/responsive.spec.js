const { test, expect } = require("@playwright/test");

const viewports = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 900 },
  { width: 1600, height: 1000 },
];

test.describe("Responsividade", () => {
  for (const viewport of viewports) {
    test(`não há rolagem horizontal em ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await page.waitForLoadState("load");

      const overflow = await page.evaluate(
        () =>
          Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) -
          document.documentElement.clientWidth
      );

      expect(overflow).toBeLessThanOrEqual(1);
    });
  }

  test("navegação desktop vira menu mobile no breakpoint", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    await expect(page.locator(".nav")).toBeVisible();
    await expect(page.locator("[data-menu-toggle]")).toBeHidden();
    await expect(page.locator(".header__cta")).toBeVisible();

    await page.setViewportSize({ width: 1024, height: 900 });

    await expect(page.locator(".nav")).toBeHidden();
    await expect(page.locator("[data-menu-toggle]")).toBeVisible();
    await expect(page.locator(".header__cta")).toBeHidden();
  });

  test("grids mudam de colunas conforme a largura", async ({ page }) => {
    const columns = (selector) =>
      page.locator(selector).evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    expect(await columns(".post-grid")).toBe(3);
    expect(await columns(".featured")).toBe(2);

    await page.setViewportSize({ width: 900, height: 900 });
    expect(await columns(".post-grid")).toBe(2);
    expect(await columns(".featured")).toBe(1);

    await page.setViewportSize({ width: 1024, height: 900 });
    expect(await columns(".featured")).toBe(1);

    await page.setViewportSize({ width: 600, height: 900 });
    expect(await columns(".post-grid")).toBe(1);
    expect(await columns(".featured")).toBe(1);
  });
});
