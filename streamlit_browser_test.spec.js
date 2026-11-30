const { test, expect } = require("@playwright/test");

test("Streamlit deployment wrapper preserves the dashboard", async ({ page }) => {
  const errors = [];
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", error => errors.push(error.message));

  await page.goto("http://127.0.0.1:8501", { waitUntil: "networkidle" });
  const dashboard = page.frameLocator("iframe");
  await expect(dashboard.locator("#mesh-selector option")).toHaveCount(5);
  await expect(dashboard.locator("#mesh-canvas canvas")).toBeVisible();
  await expect(dashboard.locator("#price-chart .bar")).toHaveCount(17);
  await expect(dashboard.locator("#dimension-chart circle").first()).toBeVisible();
  await expect(dashboard.locator("#price-chart .axis-label").last()).toHaveText("Average price (SAR)");
  await expect(dashboard.locator("#dimension-chart .axis-label").first()).toHaveText("Width (cm)");

  await dashboard.locator("#mesh-selector").selectOption("chair_0866");
  await expect(dashboard.locator("#selected-name")).toHaveText("chair_0866");
  await expect(dashboard.locator("#metric-triangles")).toHaveText("2,864");
  await expect(dashboard.locator("#mesh-source")).toHaveAttribute("href", /drive\.google\.com/);
  await expect(dashboard.locator("#ikea-source")).toHaveAttribute("href", /kaggle\.com/);
  await dashboard.locator("#category-filter").selectOption("Chairs");
  await expect(dashboard.locator("#price-chart .bar")).toHaveCount(1);
  await dashboard.locator("#price-chart .bar").first().hover();
  await expect(dashboard.locator("#tooltip")).toHaveCSS("opacity", "1");

  expect(errors).toEqual([]);
});
