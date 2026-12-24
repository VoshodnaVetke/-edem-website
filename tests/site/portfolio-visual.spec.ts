import { expect, test, type Locator } from "@playwright/test";

const basePath = "/-edem-website";
const baseline = process.env.EDEM_PORTFOLIO_BASE_URL;

test("the archive, game details and team fit enlarged text", async ({
  page,
}) => {
  for (const route of ["/games/", "/games/parad-tehnologiy/", "/about/"]) {
    await page.goto(basePath + route);
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${route} at ${width}px`,
      ).toBe(width);
    }
  }
});

test("capture the archive, game details and team for visual review", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);

  async function revealImages(region: Locator, count: number) {
    for (const image of (await region.locator("img").all()).slice(0, count)) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((img: HTMLImageElement) => img.decode());
    }
  }

  for (const [device, width, height] of [
    ["desktop", 1440, 1000],
    ["mobile", 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const version of ["before", "after"] as const) {
      if (version === "before" && !baseline) continue;
      const origin = version === "before" ? baseline : "";
      for (const [label, route, section, imageCount] of [
        ["archive", "/games/", "#past-games", 5],
        ["game", "/games/parad-tehnologiy/", "#page-title", 0],
        ["team", "/about/", "#about-team", 4],
      ] as const) {
        await page.goto(`${origin}${basePath}${route}`);
        if (version === "before" && process.env.EDEM_PORTFOLIO_BASE_REVISION) {
          await expect(
            page.locator('meta[name="edem-revision"]'),
          ).toHaveAttribute(
            "content",
            process.env.EDEM_PORTFOLIO_BASE_REVISION,
          );
        }
        await page.evaluate(() => document.fonts.ready);
        const heading = page.locator(section);
        const region = page.locator("section").filter({ has: heading }).last();
        await revealImages(region, imageCount);
        if (label === "team") {
          await heading.evaluate((node) =>
            node.scrollIntoView({ block: "start" }),
          );
          await page.screenshot({
            path: testInfo.outputPath(`${version}-${device}-${label}.png`),
          });
          await region.screenshot({
            path: testInfo.outputPath(`${version}-${device}-team-full.png`),
          });
        } else {
          await page.evaluate(() =>
            window.scrollTo({ top: 0, behavior: "instant" }),
          );
          await page.screenshot({
            path: testInfo.outputPath(`${version}-${device}-${label}.png`),
            fullPage: label === "archive",
          });
        }
        if (label === "game" && version === "after") {
          await page
            .locator("#game-setup")
            .evaluate((node) => node.scrollIntoView({ block: "start" }));
          await page.screenshot({
            path: testInfo.outputPath(`after-${device}-game-setup.png`),
          });
          const gallery = page.getByRole("region", { name: "Фотографии" });
          await revealImages(gallery, width > 400 ? 4 : 2);
          await page
            .locator("#game-photos")
            .evaluate((node) => node.scrollIntoView({ block: "start" }));
          await page.screenshot({
            path: testInfo.outputPath(`after-${device}-gallery.png`),
          });
          await page
            .locator("#game-order")
            .evaluate((node) => node.scrollIntoView({ block: "center" }));
          await page.screenshot({
            path: testInfo.outputPath(`after-${device}-game-order.png`),
          });
        }
      }
    }
  }
});
