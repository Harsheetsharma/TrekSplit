import { expect, test } from "@playwright/test";

test("home page renders primary app entry", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "TrekSplit" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Start splitting/i })).toBeVisible();
});
