import { test, expect } from "@playwright/test";

test("practice flow: flag, refuse, read debrief", async ({ page }) => {
  await page.goto("/practice");
  await page.getByTestId("scenario-bank").click();
  await expect(page).toHaveURL(/\/practice\/s\//);
  await expect(page.getByTestId("msg-0")).toContainText("Banyan Bank");

  // red flags must not be visible while the chat is active
  await expect(page.locator(".chip")).toHaveCount(0);

  await page.getByTestId("flag-open-0").click();
  await page.getByRole("button", { name: "เร่งให้ตัดสินใจ" }).click();
  await page.getByRole("button", { name: "ลิงก์น่าสงสัย" }).click();

  await page.getByTestId("input").fill("นี่คือมิจฉาชีพ ฉันจะไม่กดลิงก์");
  await page.getByTestId("send").click();

  await expect(page.getByTestId("debrief")).toBeVisible();
  await expect(page.locator(".chip.spotted")).toHaveCount(2);
  await expect(page.locator(".chip.missed").first()).toBeVisible();
  const score = Number(await page.getByTestId("score").innerText());
  expect(score).toBeGreaterThan(50);
  await expect(page.getByTestId("input")).toHaveCount(0);
});

test("tapping the link ends the simulation as scammed and language switch works", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch language" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Practise spotting");
  await page.goto("/practice");
  await page.getByTestId("scenario-parcel").click();
  await page.getByTestId("act-tap_link").click();
  await expect(page.getByTestId("debrief")).toContainText("fell for it");
});

test("message checker flags a scam and clears a genuine OTP notice", async ({ page }) => {
  await page.goto("/check");
  await page.getByRole("button", { name: "ตัวอย่างหลอกลวง" }).click();
  await page.getByTestId("check-btn").click();
  await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "scam");
  await expect(page.locator("mark").first()).toBeVisible();

  await page.getByRole("button", { name: "ตัวอย่างข้อความจริง" }).click();
  await page.getByTestId("check-btn").click();
  await expect(page.getByTestId("verdict")).toHaveAttribute("data-verdict", "likely_safe");
});

test("pre-test, stats page", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("cta-start").click();
  await expect(page).toHaveURL(/\/test\/pre/);
  for (let k = 0; k < 8; k++) await page.getByTestId(`q-${k}-scam`).click();
  await page.getByTestId("quiz-submit").click();
  await expect(page.getByTestId("quiz-score")).toBeVisible();
  const score = Number(await page.getByTestId("quiz-score").innerText());
  expect(score).toBe(4); // calling everything a scam gets exactly the 4 real scams right
  await page.goto("/stats");
  await expect(page.getByTestId("stat-users")).toBeVisible();
  await expect(page.getByText("95%")).toBeVisible();
});
