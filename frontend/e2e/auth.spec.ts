import { test, expect } from "@playwright/test";

test.describe("Authentication and Navigation", () => {
  const BASE_URL = "http://localhost:5173";
  const API_BASE_URL = "http://localhost:3000";
  const TEST_USER = {
    username: "testuser1",
    email: "testuser1@email.com",
    password: "password123",
    displayName: "Test User",
  };

  // Register test user before tests (ignore if already exists)
  test.beforeAll(async ({ request }) => {
    try {
      const response = await request.post(`${API_BASE_URL}/api/auth/register`, {
        data: TEST_USER,
      });
      console.log("Test user registration:", response.status());
    } catch (error) {
      console.log("Test user registration error (might already exist):", error);
    }
  });

  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test("should allow a user to log in and navigate to the dashboard", async ({
    page,
  }) => {
    // Navigate to login page
    await page.goto(`${BASE_URL}/login`);

    // Fill in login credentials
    await page
      .getByPlaceholder("Enter username or email")
      .fill(TEST_USER.email);
    await page.getByPlaceholder("Enter password").fill(TEST_USER.password);

    // Click the login button
    await page.getByRole("button", { name: "Login" }).click();

    // Wait for navigation to the dashboard
    await page.waitForURL(`${BASE_URL}/dashboard`);

    // Check for dashboard content
    await expect(page.getByText("Total Stories")).toBeVisible();
    await expect(page.getByText("Total Words")).toBeVisible();

    // Check for navigation links (user is logged in, so should see dashboard links)
    await expect(
      page.getByRole("link", { name: "Read Stories" })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "View Branches" })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Write Story" })).toBeVisible();

    // Check that user is logged in (should see user dropdown/logout button)
    await expect(page.getByRole("button", { name: "Logout" })).toBeVisible();
  });

  test("should show an error for invalid login credentials", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/login`);

    await page
      .getByPlaceholder("Enter username or email")
      .fill("wronguser@email.com");
    await page.getByPlaceholder("Enter password").fill("wrongpassword");
    await page.getByRole("button", { name: "Login" }).click();

    // Check for error message
    await expect(page.locator(".notification.is-danger")).toBeVisible();
    await expect(page.getByText("Invalid credentials")).toBeVisible();
  });

  test("should allow a user to log out", async ({ page }) => {
    // First, log in
    await page.goto(`${BASE_URL}/login`);
    await page
      .getByPlaceholder("Enter username or email")
      .fill(TEST_USER.email);
    await page.getByPlaceholder("Enter password").fill(TEST_USER.password);
    await page.getByRole("button", { name: "Login" }).click();
    await page.waitForURL(`${BASE_URL}/dashboard`);

    // Find and click the logout button
    await page.getByRole("button", { name: "Logout" }).click();

    // Wait a moment for logout to complete
    await page.waitForTimeout(1000);

    // Verify that the user is logged out by checking that Login link is visible
    await expect(page.getByRole("link", { name: "Login" })).toBeVisible({
      timeout: 10000,
    });
  });
});
