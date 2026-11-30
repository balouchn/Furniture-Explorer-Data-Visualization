const { test, expect } = require("@playwright/test");

test("dashboard renders and interactions work", async ({ page }) => {
  const errors = [];
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", error => errors.push(error.message));

  await page.goto("http://127.0.0.1:5000", { waitUntil: "networkidle" });
  await expect(page.locator("#mesh-selector option")).toHaveCount(5);
  await expect(page.locator("#mesh-canvas canvas")).toBeVisible();
  await expect(page.locator("#price-chart svg")).toBeVisible();
  await expect(page.locator("#dimension-chart svg")).toBeVisible();
  await expect(page.locator("#price-chart .bar")).toHaveCount(17);
  await expect(page.locator("#dimension-chart circle").first()).toBeVisible();

  await page.selectOption("#mesh-selector", "chair_0886");
  await expect(page.locator("#selected-name")).toHaveText("chair_0886");

  await page.selectOption("#category-filter", "Chairs");
  await expect(page.locator("#price-chart .bar")).toHaveCount(1);
  await expect(page.locator("#dimension-chart circle").first()).toBeVisible();

  await page.screenshot({ path: "screenshots/01_3d_mesh_viewer.png", fullPage: true });
  await page.locator("#analytics").screenshot({ path: "screenshots/02_furniture_analytics.png" });

  expect(errors).toEqual([]);
});
