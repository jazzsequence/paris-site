import { expect, test } from "@playwright/test";

/**
 * The hero's text sits at the bottom of the hero, so a hero taller than the screen pushes the title and buttons
 * below the fold. From lg up the hero height is capped at the screen less the header; this renders the real home
 * page (header included) at desktop sizes, including a 1080p monitor with the browser toolbar taken off, and checks
 * the kicker, title and last button all end inside the first screen.
 */
const SIZES: [number, number][] = [[1024, 768], [1280, 720], [1440, 900], [1920, 950], [1920, 1080], [2560, 1080], [2560, 1440]];

test.skip(({ isMobile }) => isMobile === true, "sets its own viewports");

test("hero kicker, title and buttons end above the fold on desktop screens", async ({ page }) => {
  for (const [w, h] of SIZES) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await page.waitForSelector("section h1");
    const box = await page.evaluate(() => {
      const hero = document.querySelector("section")!;
      const buttons = [...hero.querySelectorAll("a")];
      return {
        kickerTop: hero.querySelector("p.font-gothic")!.getBoundingClientRect().top,
        titleBottom: hero.querySelector("h1")!.getBoundingClientRect().bottom,
        buttonsBottom: Math.max(...buttons.map((a) => a.getBoundingClientRect().bottom)),
      };
    });
    expect(box.kickerTop, `${w}x${h}: kicker starts on screen`).toBeGreaterThanOrEqual(0);
    expect(box.titleBottom, `${w}x${h}: title ends above the fold`).toBeLessThanOrEqual(h);
    expect(box.buttonsBottom, `${w}x${h}: buttons end above the fold`).toBeLessThanOrEqual(h);
  }
});
