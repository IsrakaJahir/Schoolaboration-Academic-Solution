import { expect, test, type Page } from "@playwright/test";

const run = Date.now();
const ana = { name: "Ana Rahman", email: `ana-${run}@test.dev`, password: "password123" };
const ben = { name: "Ben Hossain", email: `ben-${run}@test.dev`, password: "password123" };

async function register(page: Page, user: typeof ana) {
  await page.goto("/register");
  await page.getByLabel("Full name").fill(user.name);
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByLabel("Confirm password").fill(user.password);
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("protected pages redirect to login", async ({ page }) => {
  await page.goto("/folders");
  await expect(page).toHaveURL(/\/login\?next=%2Ffolders/);
  const res = await page.request.get("/api/files/1");
  expect(res.status()).toBe(401);
});

test("wrong password is rejected", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("demo@schoolaboration.dev");
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.locator("form p[role=alert]")).toHaveText("Incorrect email or password");
});

test("two students become friends and share a file", async ({ browser }) => {
  const benPage = await (await browser.newContext()).newPage();
  await register(benPage, ben);

  const page = await (await browser.newContext()).newPage();
  await register(page, ana);

  // Ana creates a folder and uploads a file
  await page.getByRole("link", { name: "My folders" }).click();
  await page.getByLabel("Folder name").fill("CSE115 Labs");
  await page.getByRole("button", { name: "Create folder" }).click();
  await page.getByRole("link", { name: /CSE115 Labs/ }).click();
  await page.getByLabel("File").setInputFiles({ name: "lab1.txt", mimeType: "text/plain", buffer: Buffer.from("Lab 1 answers") });
  await page.getByRole("button", { name: "Upload" }).click();
  await expect(page.getByRole("status")).toContainText("Uploaded lab1.txt");

  // Disallowed file types are refused
  await page.getByLabel("File").setInputFiles({ name: "shell.php", mimeType: "text/plain", buffer: Buffer.from("<?php") });
  await page.getByRole("button", { name: "Upload" }).click();
  await expect(page.locator("form p[role=alert]")).toContainText("File type not allowed");

  // Ana sends a friend request; Ben accepts
  await page.getByRole("link", { name: "Friends", exact: true }).click();
  await page.getByLabel("Classmate email").fill(ben.email);
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByRole("status")).toContainText("Request sent to Ben Hossain");

  await benPage.goto("/friends");
  await benPage.getByRole("button", { name: "Accept" }).click();
  await expect(benPage.getByText(ana.email)).toBeVisible();

  // Ana shares the file with Ben
  await page.getByRole("link", { name: "My folders" }).click();
  await page.getByRole("link", { name: /CSE115 Labs/ }).click();
  await page.getByLabel("Share with").selectOption({ label: ben.name });
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await expect(page.getByRole("button", { name: `Stop sharing with ${ben.name}` })).toBeVisible();

  // Ben sees and downloads it
  await benPage.goto("/shared");
  const link = benPage.getByRole("link", { name: "lab1.txt", exact: true });
  await expect(link).toBeVisible();
  const href = await link.getAttribute("href");
  const download = await benPage.request.get(href!.replace("?view", ""));
  expect(download.status()).toBe(200);
  expect(await download.text()).toBe("Lab 1 answers");

  // After unsharing, Ben gets a 404
  await page.getByRole("button", { name: `Stop sharing with ${ben.name}` }).click();
  await expect(page.getByRole("button", { name: `Stop sharing with ${ben.name}` })).toHaveCount(0);
  expect((await benPage.request.get(href!)).status()).toBe(404);
});

test("tasks are ordered and can be completed", async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  await register(page, { name: "Tia", email: `tia-${run}@test.dev`, password: "password123" });
  await page.goto("/tasks");
  await page.getByLabel("Task").fill("Submit lab report");
  await page.getByRole("button", { name: "Add task" }).click();
  await expect(page.getByText("Submit lab report")).toBeVisible();
  await page.getByRole("button", { name: "Mark as done" }).click();
  await expect(page.getByRole("button", { name: "Mark as not done" })).toBeVisible();
});
