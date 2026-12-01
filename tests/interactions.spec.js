const { test, expect } = require("@playwright/test");

test.describe("Interações", () => {
  test("alterna o tema e persiste a preferência", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    const html = page.locator("html");
    const toggle = page.locator("[data-theme-toggle]");

    await expect(html).toHaveAttribute("data-theme", "light");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");

    await toggle.click();

    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#00121F");

    await page.reload();

    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");

    await toggle.click();
    await expect(html).toHaveAttribute("data-theme", "light");

    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "light");
  });

  test("respeita a preferência do sistema quando não há escolha salva", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.evaluate(() => localStorage.clear());
    await page.emulateMedia({ colorScheme: "light" });
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("menu mobile abre, fecha com Escape e devolve o foco", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const toggle = page.locator("[data-menu-toggle]");
    const menu = page.locator("[data-menu]");

    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();

    await toggle.click();

    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(menu).toBeVisible();
    await expect(page.locator("#menu a").first()).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test("clicar em um link do menu fecha o menu", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const toggle = page.locator("[data-menu-toggle]");
    await toggle.click();
    await expect(page.locator("[data-menu]")).toBeVisible();

    await page.locator('#menu a[href="#newsletter"]').click();

    await expect(page.locator("[data-menu]")).toBeHidden();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page).toHaveURL(/#newsletter$/);
  });

  test("valida o e-mail da newsletter antes de confirmar", async ({ page }) => {
    await page.goto("/");

    const input = page.locator("#email");
    const feedback = page.locator("#email-feedback");
    const submit = page.locator('[data-newsletter] button[type="submit"]');

    await submit.click();
    await expect(feedback).toHaveText("Informe seu e-mail para continuar.");
    await expect(feedback).toHaveClass(/is-error/);
    await expect(input).toHaveAttribute("aria-invalid", "true");

    await input.fill("email-invalido");
    await submit.click();
    await expect(feedback).toHaveText(/Digite um e-mail válido/);
    await expect(input).toHaveAttribute("aria-invalid", "true");

    await input.fill("voce@exemplo.com");
    await submit.click();

    await expect(feedback).toHaveClass(/is-success/, { timeout: 5_000 });
    await expect(feedback).toContainText("nenhum e-mail foi enviado");
    await expect(input).toHaveValue("");
    await expect(input).not.toHaveAttribute("aria-invalid", "true");
  });

  test("botão de voltar ao topo aparece após rolar e funciona", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const toTop = page.locator("[data-to-top]");
    await expect(toTop).not.toBeVisible();

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(toTop).toBeVisible();

    await toTop.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("header ganha estado de rolagem", async ({ page }) => {
    await page.goto("/");

    const header = page.locator("[data-header]");
    await expect(header).not.toHaveClass(/is-scrolled/);

    await page.evaluate(() => window.scrollTo(0, 200));
    await expect(header).toHaveClass(/is-scrolled/);

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(header).not.toHaveClass(/is-scrolled/);
  });
});
