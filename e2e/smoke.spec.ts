import { test, expect } from "@playwright/test";

test.describe("Wedding RAB Planner — Public, Auth, PWA & Responsive Smoke", () => {
  test("renders editorial landing page cleanly without console errors or horizontal overflow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");
    await expect(page).toHaveTitle(/Wedding RAB Planner/);
    await expect(page.getByText("Wedding RAB").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Masuk" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Daftar Gratis" })).toBeVisible();

    // Ensure diorama artwork loaded cleanly
    const diorama = page.locator('img[src*="pwa-rab-diorama"]').first();
    await expect(diorama).toBeVisible();
    const loadedWidth = await diorama.evaluate((img: HTMLImageElement) => img.naturalWidth);
    expect(loadedWidth).toBeGreaterThan(0);

    // Ensure zero horizontal overflow at current viewport and ultra-narrow 320px / 768px tablet
    for (const width of [null, 320, 768]) {
      if (width) {
        await page.setViewportSize({ width, height: 740 });
      }
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);
    }

    // Keyboard navigation works across primary links
    await page.keyboard.press("Tab");
    const focusedTag = await page.evaluate(() => document.activeElement?.tagName);
    expect(["A", "BUTTON"]).toContain(focusedTag);

    expect(consoleErrors).toEqual([]);
  });

  test("renders AuthShell login & register pages cleanly with zero overflow", async ({
    page,
  }) => {
    await page.goto("/login");
    await expect(page.getByText("Masuk ke Akun")).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();

    const loginOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(loginOverflow).toBe(false);

    await page.goto("/register");
    await expect(page.getByText("Buat Akun Baru")).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();

    const registerOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(registerOverflow).toBe(false);
  });

  test("redirects unauthenticated workspace routes to /login", async ({ page }) => {
    await page.goto("/wedding");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/wedding/new");
    await expect(page).toHaveURL(/\/login/);
  });

  test("serves valid PWA manifest, service worker, offline fallback, and health endpoint", async ({
    request,
    page,
  }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.status()).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.ok).toBe(true);
    expect(healthJson.service).toBe("wedding-rab");

    const manifestRes = await request.get("/manifest.json");
    expect(manifestRes.status()).toBe(200);
    const manifestJson = await manifestRes.json();
    expect(manifestJson.theme_color).toBe("#FCF9F7");
    expect(manifestJson.background_color).toBe("#FCF9F7");

    const swRes = await request.get("/sw.js");
    expect(swRes.status()).toBe(200);

    await page.goto("/offline.html");
    await expect(page.getByText("Koneksi Internet Terputus")).toBeVisible();
  });
});
