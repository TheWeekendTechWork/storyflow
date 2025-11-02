import { test, expect } from "@playwright/test";

test.describe("Dashboard Navbar Auth Buttons", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dashboard");
  });

  test("Login button in navbar navigates to login page", async ({ page }) => {
    await page.getByRole("link", { name: /login/i }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: /login/i })).toBeVisible();
  });

  test("Register button in navbar navigates to register page", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await page.getByRole("link", { name: /register/i }).click();
    await expect(page).toHaveURL(/\/register$/);
    await expect(
      page.getByRole("heading", { name: /register|join/i })
    ).toBeVisible();
  });
});
