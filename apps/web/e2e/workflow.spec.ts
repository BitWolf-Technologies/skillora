import { test, expect } from "@playwright/test";
test("student learns, quiz is graded, instructor observes, and admin manages access", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Try Live Demo" }).click();
  await expect(
    page.getByRole("heading", { name: "Welcome back, Alex" }),
  ).toBeVisible();
  await page.screenshot({
    path: ".demo/web-overview-desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("link", { name: "Explore courses", exact: true })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Search courses…" })
    .fill("Typography");
  await expect(
    page.getByRole("link", {
      name: "Typography for digital products",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Typography for digital products", exact: true })
    .click();
  await page.getByRole("button", { name: "Enrol in this course" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Start with the right problem",
      level: 1,
    }),
  ).toBeVisible();
  const video = page.locator("video");
  await expect(video).toBeVisible();
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.readyState))
    .toBeGreaterThanOrEqual(2);
  await video.evaluate(async (v: HTMLVideoElement) => {
    v.muted = true;
    await v.play();
  });
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0);
  await video.evaluate((v: HTMLVideoElement) => v.pause());
  await page.getByRole("button", { name: "Save lesson", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Saved", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Mark complete & continue" }).click();
  await expect(
    page.getByRole("heading", {
      name: "Research & discovery",
      exact: true,
      level: 1,
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Foundation check-in/ }).click();
  await page.getByRole("button", { name: "Begin knowledge check" }).click();
  await page
    .getByLabel("A clear problem and measurable outcome", { exact: false })
    .check();
  await page.getByLabel("True", { exact: false }).check();
  await page
    .getByLabel("Use customer evidence and explain the tradeoffs", {
      exact: false,
    })
    .check();
  await page.getByRole("button", { name: "Submit answers" }).click();
  await expect(
    page.getByRole("heading", { name: "100%", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("cell", { name: "100%", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Live demo" }).click();
  await page.getByRole("button", { name: /Instructor Create courses/ }).click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Olivia." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Students", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Search students by name or email…" })
    .fill("Alex Morgan");
  await expect(
    page.getByRole("cell", {
      name: "Typography for digital products",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByText("100% · Passed", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "View details" })
    .filter({ visible: true })
    .last()
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByRole("button", { name: "Live demo" }).click();
  await page
    .getByRole("button", { name: /Administrator Manage people/ })
    .click();
  await page.getByRole("link", { name: "Categories", exact: true }).click();
  await page.getByRole("button", { name: "Add category" }).click();
  await page.getByLabel("Category name").fill("Creative confidence");
  await page.getByRole("button", { name: "Save category" }).click();
  await expect(
    page.getByRole("heading", { name: "Creative confidence", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Content reports" }).click();
  await page.getByRole("button", { name: "Mark resolved" }).first().click();
  await expect(page.getByText("resolved", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
test("mobile browser layout, navigation and profile validation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Try Live Demo" }).click();
  await expect(
    page.getByRole("heading", { name: "Welcome back, Alex" }),
  ).toBeVisible();
  await page.screenshot({
    path: ".demo/web-overview-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "Settings & profile" }).click();
  await page.getByLabel("Full name").fill("A");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await page.getByLabel("Full name").fill("Alex Rivera");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Your profile has been updated.")).toBeVisible();
  await page.getByRole("button", { name: "Use dark mode" }).click();
  expect(await page.locator("html").getAttribute("data-theme")).toBe("dark");
  await page.getByRole("button", { name: "Live demo" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
