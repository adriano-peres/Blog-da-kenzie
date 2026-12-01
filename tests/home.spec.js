const { test, expect } = require("@playwright/test");

test.describe("Página inicial", () => {
  test("carrega sem erros e sem recursos quebrados", async ({ page, request }) => {
    const consoleErrors = [];
    const pageErrors = [];
    const failedRequests = [];

    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("requestfailed", (requestItem) => {
      failedRequests.push(`${requestItem.url()} — ${requestItem.failure()?.errorText}`);
    });
    page.on("response", (response) => {
      if (response.status() >= 400) {
        failedRequests.push(`${response.status()} ${response.url()}`);
      }
    });

    const response = await page.goto("/");
    expect(response.status()).toBe(200);
    await expect(page).toHaveTitle("Blog da Kenzie — Ideias que compilam carreiras");
    await page.waitForLoadState("networkidle");

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);

    for (const asset of [
      "css/style.css",
      "css/fonts.css",
      "js/main.js",
      "assets/img/og-image.png",
      "assets/img/favicon-32.png",
      "assets/fonts/montserrat-latin.woff2",
    ]) {
      const assetResponse = await request.get(asset);
      expect(assetResponse.status(), asset).toBe(200);
    }
  });

  test("tem estrutura semântica e o conteúdo esperado", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("Ideias que");
    await expect(page.locator("body > header.site-header")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("body > footer.site-footer")).toHaveCount(1);
    await expect(page.locator("main article")).toHaveCount(4);

    const links = page.locator("main article .card-link");
    await expect(links).toHaveCount(4);

    for (let index = 0; index < 4; index += 1) {
      const link = links.nth(index);
      await expect(link).toHaveAttribute("href", /^https:\/\/kenzie\.com\.br\/blog\//);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
      expect((await link.innerText()).trim().length).toBeGreaterThan(10);
    }

    await expect(page.locator("main article .chip")).toHaveCount(4);
    await expect(page.locator("main article .avatar")).toHaveCount(4);

    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description.length).toBeGreaterThan(50);
    expect(description.length).toBeLessThan(170);

    const headings = await page.locator("h1, h2, h3").allInnerTexts();
    expect(headings.length).toBeGreaterThanOrEqual(8);

    const ids = await page.evaluate(() => {
      const all = [...document.querySelectorAll("[id]")].map((element) => element.id);
      return all.filter((id, index) => all.indexOf(id) !== index);
    });
    expect(ids).toEqual([]);
  });

  test("carrega todas as imagens e tem textos alternativos", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const images = page.locator("img");
    const total = await images.count();
    expect(total).toBeGreaterThanOrEqual(7);

    for (let index = 0; index < total; index += 1) {
      const image = images.nth(index);
      expect(await image.getAttribute("alt"), `img #${index}`).not.toBeNull();
      await expect
        .poll(async () => image.evaluate((element) => element.complete && element.naturalWidth > 0), {
          message: `imagem #${index} não carregou`,
        })
        .toBe(true);
    }
  });

  test("links, metadados e dados estruturados são consistentes", async ({ page }) => {
    await page.goto("/");

    const missingAnchors = await page.evaluate(() =>
      [...document.querySelectorAll('a[href^="#"]')]
        .map((anchor) => anchor.getAttribute("href"))
        .filter((href) => href.length > 1 && !document.querySelector(href))
    );
    expect(missingAnchors).toEqual([]);

    const unsafeExternalLinks = await page.evaluate(() =>
      [...document.querySelectorAll('a[href^="http"]')]
        .filter((anchor) => !/(^|\s)noopener(\s|$)/.test(anchor.rel))
        .map((anchor) => anchor.href)
    );
    expect(unsafeExternalLinks).toEqual([]);

    const structuredData = JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent()
    );
    expect(structuredData["@context"]).toBe("https://schema.org");
    expect(structuredData["@type"]).toBe("Blog");
    expect(structuredData.blogPost).toHaveLength(4);
    for (const post of structuredData.blogPost) {
      expect(post.headline.length).toBeGreaterThan(10);
      expect(post.author.name.length).toBeGreaterThan(3);
      expect(post.url).toMatch(/^https:\/\/kenzie\.com\.br\/blog\//);
    }

    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\//);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  });
});
