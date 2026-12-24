import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const home = "/-edem-website/";
const basePreview = process.env.EDEM_HOME_BASE_URL;
const baseRevision = process.env.EDEM_HOME_BASE_REVISION;

test("commercial homepage reflows and keeps its actions readable", async ({
  page,
}) => {
  await page.goto(home);
  const hero = page.getByRole("region", {
    name: "Живые сюжетные ролевые игры в Москве",
  });
  const title = hero.getByRole("heading", { level: 1 });
  const lead = hero.getByText(/^Вы получаете персонажа и личные цели/);
  const photo = hero.getByRole("img");
  const order = hero.getByRole("link", { name: "Заказать игру" });
  const announcements = hero.getByRole("link", { name: "Смотреть анонсы" });

  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const scale of [100, 200]) {
      const zoom = await page.addStyleTag({
        content: `html {font-size: ${scale}%}`,
      });
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `homepage width at ${width}px, ${scale}%`,
      ).toBe(width);
      for (const action of [order, announcements]) {
        expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      expect(
        await title.evaluate((node) =>
          parseFloat(getComputedStyle(node).fontSize),
        ),
      ).toBeGreaterThanOrEqual(30);
      expect(
        await lead.evaluate((node) =>
          parseFloat(getComputedStyle(node).fontSize),
        ),
      ).toBeGreaterThanOrEqual(16);
      if (width <= 430) {
        const imageTop = (await photo.boundingBox())!.y;
        for (const action of [order, announcements]) {
          const box = (await action.boundingBox())!;
          expect(box.y + box.height).toBeLessThan(imageTop);
        }
      }
      await zoom.evaluate((node) => node.parentNode?.removeChild(node));
    }
  }

  await announcements.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(announcements).toBeFocused();
  expect(
    await announcements.evaluate((node) => node.matches(":focus-visible")),
  ).toBe(true);
  await announcements.press("Enter");
  await expect(page).toHaveURL(/#announcements$/);
  await expect(
    page.getByRole("heading", { name: "Анонсы и контакты" }),
  ).toBeInViewport();

  const faq = page.getByText("Подойдёт ли игра новичкам?", { exact: true });
  await faq.press("Enter");
  await expect(
    page.getByText("Выбирайте игры, рассчитанные на новичков.", {
      exact: false,
    }),
  ).toBeVisible();

  const accessibility = await new AxeBuilder({ page })
    .include("[data-commercial-home]")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("capture the commercial home for visual review", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);

  async function capture(
    label: string,
    version: "before" | "after",
    portfolio: string,
  ) {
    await page.evaluate(() => document.fonts.ready);
    await page
      .locator("main img")
      .first()
      .evaluate((img: HTMLImageElement) => img.decode());
    await page.screenshot({
      path: testInfo.outputPath(`${version}-${label}.png`),
    });

    for (const [section, region] of [
      ["portfolio", page.getByRole("region", { name: portfolio })],
      ["announcements", page.locator("#announcements")],
    ] as const) {
      for (const img of await region.locator("img").all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate((node: HTMLImageElement) => node.decode());
      }
      await region.evaluate((node) => node.scrollIntoView({ block: "start" }));
      await page.screenshot({
        path: testInfo.outputPath(`${version}-${label}-${section}.png`),
      });
    }
  }

  for (const [label, width, height] of [
    ["desktop", 1440, 1000],
    ["mobile", 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    if (basePreview) {
      await page.goto(basePreview);
      if (baseRevision) {
        await expect(
          page.locator('meta[name="edem-revision"]'),
        ).toHaveAttribute("content", baseRevision);
      }
      await capture(label, "before", "Истории, которые уже случились");
    }
    await page.goto(home);
    await capture(label, "after", "Прошедшие игры");
    for (const img of await page.locator("main img").all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate((node: HTMLImageElement) => node.decode());
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      fullPage: true,
      path: testInfo.outputPath(`after-${label}-full-page.png`),
    });
  }
});
