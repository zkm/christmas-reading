import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

const KEY = "xmas-reading-2026";
const readings = JSON.parse(readFileSync(new URL("../data/readings.json", import.meta.url)));

// Pin the clock to December 10 so "today" is deterministic.
async function open(page, { hash = "", read = [] } = {}) {
  await page.clock.setFixedTime(new Date("2026-12-10T10:00:00"));
  await page.addInitScript(
    ([key, value]) => {
      if (!sessionStorage.getItem("seeded")) {
        localStorage.setItem(key, JSON.stringify(value));
        sessionStorage.setItem("seeded", "1");
      }
    },
    [KEY, read],
  );
  await page.goto("/" + hash);
  await expect(page.locator(".door")).toHaveCount(25);
}

test.describe("readings data", () => {
  test("has days 1–25 in order, each with verses", () => {
    expect(readings.map((r) => r.day)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
    for (const r of readings) {
      expect(r.section, `day ${r.day} section`).toBeTruthy();
      expect(r.ref, `day ${r.day} ref`).toBeTruthy();
      expect(r.verses.length, `day ${r.day} verses`).toBeGreaterThan(0);
      for (const [n, text] of r.verses) {
        expect(Number.isInteger(n) && n > 0, `day ${r.day} verse number`).toBe(true);
        expect(text.trim().length, `day ${r.day} verse ${n} text`).toBeGreaterThan(0);
      }
    }
  });
});

test.describe("behaviour", () => {
  test("opens on today's reading and highlights today's door", async ({ page }) => {
    await open(page);
    await expect(page.locator("#read h2")).toHaveText("Day 10 · Matthew 1:22–25");
    await expect(page.locator(".door.today")).toHaveAttribute("data-d", "10");
    await expect(page.locator(".door.today")).toHaveAttribute("aria-label", /today/);
  });

  test("a #day-N link opens that day", async ({ page }) => {
    await open(page, { hash: "#day-3" });
    await expect(page.locator("#read h2")).toHaveText("Day 3 · Isaiah 9:6–7");
    await expect(page.locator('.door[data-d="3"]')).toHaveAttribute("aria-current", "true");
  });

  test("marking a day as read survives a reload", async ({ page }) => {
    await open(page, { hash: "#day-2" });
    await page.locator("#mark").click();
    await expect(page.locator("#mark")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#ptext")).toHaveText("1 of 25 read");
    await page.reload();
    await expect(page.locator('.door[data-d="2"]')).toHaveClass(/done/);
    await expect(page.locator("#ptext")).toHaveText("1 of 25 read");
  });

  test("reset needs two clicks", async ({ page }) => {
    await open(page, { read: [1, 2, 3] });
    await expect(page.locator("#ptext")).toHaveText("3 of 25 read");
    await page.locator("#reset").click();
    await expect(page.locator("#ptext")).toHaveText("3 of 25 read");
    await page.locator("#reset").click();
    await expect(page.locator("#ptext")).toHaveText("0 of 25 read");
  });

  test("shows a message instead of failing silently if readings can't load", async ({ page }) => {
    await page.route("**/data/readings.json", (route) => route.fulfill({ status: 500 }));
    await page.goto("/");
    await expect(page.locator(".err")).toBeVisible();
  });
});

test.describe("keyboard focus is kept after each action", () => {
  test("choosing a door moves focus to the reading heading", async ({ page }) => {
    await open(page);
    await page.locator('.door[data-d="7"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#read h2")).toBeFocused();
    await expect(page.locator("#read h2")).toHaveText(/Day 7/);
  });

  test("Next and Previous keep focus on themselves", async ({ page }) => {
    await open(page, { hash: "#day-5" });
    await page.locator("#next").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#read h2")).toHaveText(/Day 6/);
    await expect(page.locator("#next")).toBeFocused();
    await page.locator("#prev").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#prev")).toBeFocused();
  });

  test("Mark as read keeps focus on the button", async ({ page }) => {
    await open(page);
    await page.locator("#mark").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#mark")).toBeFocused();
    await expect(page.locator("#mark")).toHaveAttribute("aria-pressed", "true");
  });

  test("arrow keys on a door move focus to the next door", async ({ page }) => {
    await open(page, { hash: "#day-4" });
    await page.locator('.door[data-d="4"]').focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator('.door[data-d="5"]')).toBeFocused();
    await expect(page.locator("#status")).toHaveText(/Day 5/);
  });

  test("Next on day 24 lands somewhere sensible when it becomes disabled", async ({ page }) => {
    await open(page, { hash: "#day-24" });
    await page.locator("#next").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#next")).toBeDisabled();
    await expect(page.locator("#read h2")).toBeFocused();
  });
});

test.describe("layout", () => {
  for (const width of [320, 375, 768, 1280]) {
    test(`no sideways scrolling at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("calendar is capped on wide screens", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const box = await page.locator("#cal").boundingBox();
    expect(box.width).toBeLessThanOrEqual(560);
  });

  test("buttons meet the 24px minimum target size", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await open(page);
    const small = await page
      .locator("button, a")
      .evaluateAll((els) =>
        els
          .map((e) => ({ text: e.textContent.trim(), ...e.getBoundingClientRect().toJSON() }))
          .filter((r) => r.width < 24 || r.height < 24),
      );
    expect(small).toEqual([]);
  });
});

test.describe("accessibility (WCAG 2.2 AA, axe-core)", () => {
  for (const colorScheme of ["light", "dark"]) {
    for (const width of [375, 1280]) {
      test(`${colorScheme} mode at ${width}px`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        // Some doors read, today highlighted, so every door state is checked.
        await open(page, { hash: "#day-10", read: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
          .analyze();
        expect(
          violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`),
        ).toEqual([]);
      });
    }
  }
});
