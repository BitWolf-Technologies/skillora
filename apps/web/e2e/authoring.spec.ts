import { test, expect } from "@playwright/test";
test("instructor publishes a course and student earns a verified certificate", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Instructor", exact: true }).click();
  await page.getByRole("button", { name: "Try Live Demo" }).click();
  await expect(
    page.getByRole("heading", { name: "Good to see you, Olivia." }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Create a course", exact: true })
    .click();
  await page
    .getByLabel("Course title", { exact: true })
    .fill("A clearer creative brief");
  await page
    .getByLabel("One-line introduction")
    .fill("Turn a broad idea into one useful next step.");
  await page
    .getByLabel("About this course")
    .fill(
      "Create a clear brief for the fictional Juniper Studio project. Define one customer problem and explain a practical next step.",
    );
  await page.getByRole("button", { name: "Curriculum", exact: true }).click();
  await page
    .getByLabel("Lesson title", { exact: true })
    .fill("Give your idea a purpose");
  await page.getByRole("button", { name: "Add resource", exact: true }).click();
  await page.getByRole("button", { name: "Quiz builder", exact: true }).click();
  await expect(page.getByLabel("Answer explanation")).toBeVisible();
  await page.getByLabel("Course status").selectOption("published");
  await page.getByRole("button", { name: "Save course", exact: true }).click();
  await expect(
    page.getByText(
      "Your course is published. A new possibility for your learners.",
    ),
  ).toBeVisible();
  await page.getByRole("button", { name: "Live demo" }).click();
  await page.getByRole("button", { name: /Student Discover/ }).click();
  await page
    .getByRole("link", { name: "Explore courses", exact: true })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Search courses…" })
    .fill("A clearer creative brief");
  await page
    .getByRole("link", { name: "A clearer creative brief", exact: true })
    .click();
  await page.getByRole("button", { name: "Enrol in this course" }).click();
  await expect(
    page.getByRole("heading", { name: "Give your idea a purpose", level: 1 }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Mark complete & continue" }).click();
  await page
    .getByRole("link", {
      name: /Knowledge check 2 questions|Knowledge check 1 questions/,
    })
    .click();
  await page.getByRole("button", { name: "Begin knowledge check" }).click();
  await page
    .getByLabel("A clear problem and measurable outcome", { exact: false })
    .check();
  await page.getByRole("button", { name: "Submit answers" }).click();
  await expect(
    page.getByRole("heading", { name: "100%", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Certificates", exact: true }).click();
  await expect(
    page.getByRole("heading", {
      name: "A clearer creative brief",
      exact: true,
    }),
  ).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download SVG" }).click();
  expect((await download).suggestedFilename()).toMatch(/^SK-DEMO-.*\.svg$/);
  await page.getByRole("button", { name: "Verify reference" }).click();
  await expect(page.getByRole("dialog")).toContainText("Alex Morgan");
  await expect(page.getByRole("dialog")).toContainText(
    "A clearer creative brief",
  );
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "A clearer creative brief",
      exact: true,
    }),
  ).toBeVisible();
});
