import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("fresh demo supports the human relationship workflow", async ({
  page,
}, testInfo) => {
  await expect(page.getByText("12 people · archived hidden")).toBeVisible();
  await expect(page.locator(".card")).toHaveCount(11);
  await page.getByRole("button", { name: /Priya Shah/ }).click();
  await expect(page.locator(".drawer")).toBeVisible();
  await expect(
    page.getByText("send revised pricing", { exact: true }),
  ).toBeVisible();

  const due = page.getByLabel("Due date for send revised pricing");
  await due.fill("2026-09-02");
  await expect(due).toHaveValue("2026-09-02");
  await page
    .getByPlaceholder("What happened with Priya?")
    .fill("Shared the revised product brief.");
  await page.getByRole("button", { name: /Log note/ }).click();
  await expect(
    page.getByText("Shared the revised product brief."),
  ).toBeVisible();

  await page.screenshot({
    path: testInfo.outputPath("keep-board.png"),
    fullPage: true,
  });
});

test("reset restores the original fictional world", async ({ page }) => {
  await page.getByRole("button", { name: /Add person/ }).click();
  await expect(page.getByText("13 people · archived hidden")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: /Reset demo/ }).click();
  await expect(page.getByText("12 people · archived hidden")).toBeVisible();
});

test("board remains usable at a mobile viewport", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "Mobile viewport assertion");
  await expect(
    page.getByRole("heading", { name: /People you mean/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Priya Shah/ }).click();
  const drawer = page.locator(".drawer");
  await expect(drawer).toBeVisible();
  const width = await page.evaluate(() => innerWidth);
  await expect(drawer).toHaveCSS("width", `${width}px`);
  await page.screenshot({
    path: testInfo.outputPath("keep-mobile.png"),
    fullPage: true,
  });
});
