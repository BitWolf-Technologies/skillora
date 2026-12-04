import { test, expect } from "@playwright/test";

test("sidebar scrolls independently on short desktop and mobile screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.goto("/");
  await page.getByRole("button", { name: "Try Live Demo" }).click();
  const sidebar = page.locator(".sidebar");
  await expect(
    sidebar.getByRole("link", { name: "Overview", exact: true }),
  ).toBeVisible();

  for (const viewport of [
    { width: 1280, height: 500 },
    { width: 390, height: 500 },
  ]) {
    await page.setViewportSize(viewport);
    if (viewport.width < 760) {
      await page.getByRole("button", { name: "Open navigation" }).click();
    }
    expect(
      await sidebar.evaluate((el) => el.scrollHeight > el.clientHeight),
    ).toBe(true);
    const pageScroll = await page.evaluate(() => window.scrollY);
    await sidebar.hover();
    await page.mouse.wheel(0, 1600);
    await expect
      .poll(() => sidebar.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(0);
    const footer = sidebar.locator(".bitwolf");
    await expect
      .poll(async () => {
        const bounds = await footer.boundingBox();
        return (
          !!bounds &&
          bounds.y >= 0 &&
          bounds.y + bounds.height <= viewport.height
        );
      })
      .toBe(true);
    expect(await page.evaluate(() => window.scrollY)).toBe(pageScroll);
    await sidebar.getByRole("link", { name: "Settings & profile" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByLabel("Full name")).toBeVisible();
    if (viewport.width >= 760) await page.goto("/");
  }
});
