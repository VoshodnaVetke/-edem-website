import { expect, test } from "@playwright/test";
import { worldArticleEntries } from "../../apps/site/config/world-articles";

const base = "/-edem-website";
const display = /Tektur Variable/;
const body = /Onest Variable/;

test("headings, leads and editorial accents use Tektur without changing reading and author styles", async ({
  page,
}) => {
  await page.goto(`${base}/`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS(
    "font-family",
    display,
  );
  await expect(
    page.getByText(/^Вы получаете персонажа и личные цели/),
  ).toHaveCSS("font-family", display);
  await expect(page.getByText(/^Проводим открытые игры/)).toHaveCSS(
    "font-family",
    body,
  );
  await expect(
    page.getByText("Персонажи со своими интересами", {
      exact: true,
    }),
  ).toHaveCSS("font-family", display);

  await page.goto(`${base}/world/`);
  await expect(
    page.getByText("Социальный рейтинг. Религия, ставшая властью."),
  ).toHaveCSS("font-family", display);

  await page.goto(`${base}/world/neurochip/`);
  await expect(
    page.getByText(/^В Эдеме вклад каждого человека в благополучие общества/),
  ).toHaveCSS("font-family", body);
  await expect(page.getByText("300 баллов", { exact: true })).toHaveCSS(
    "font-family",
    display,
  );

  await page.goto(`${base}/about/`);
  const quote = page
    .getByRole("region", { name: "Наша команда" })
    .locator("blockquote p")
    .first();
  await expect(quote).toHaveCSS("font-family", /Caveat/);
  const storyLines = page
    .getByRole("region", { name: "Наша команда" })
    .locator("blockquote p");
  for (const paragraph of await storyLines.all()) {
    await expect(paragraph).toHaveCSS("font-family", /Caveat/);
  }
  await expect(storyLines.locator("strong").first()).toHaveCSS(
    "font-family",
    body,
  );

  await page.goto(`${base}/order/`);
  await expect(page.getByText("Сравнить тарифы", { exact: true })).toHaveCSS(
    "font-family",
    display,
  );
  await expect(
    page
      .locator("summary")
      .getByText("Ролевая игра в помещении (кабинетная)", { exact: true }),
  ).toHaveCSS("font-family", display);
  await page.goto(`${base}/games/parad-tehnologiy/`);
  await expect(page.locator(".edem-game-focus__heading").first()).toHaveCSS(
    "font-family",
    display,
  );
});

test("enlarged leads reflow on the main pages without changing form fields", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });

  for (const route of ["/", "/world/", "/order/", "/collaboration/"]) {
    await page.goto(base + route);
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    await page.evaluate(() => document.fonts.ready);
    const lead = page.getByRole("main").locator(".edem-type-lead").first();
    await expect(lead).toHaveCSS("font-family", display);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      `whole-page reflow on ${route}`,
    ).toBe(320);

    if (route === "/order/" || route === "/collaboration/") {
      const button = page
        .getByRole("main")
        .getByRole("button", {
          name:
            route === "/order/" ? "Подготовить черновик" : "Оставить заявку",
          exact: true,
        })
        .first();
      await button.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      const name = dialog.getByRole("textbox", {
        name: route === "/order/" ? "Имя" : "Ваше имя или название МГ",
        exact: true,
      });
      await expect(name).toHaveCSS("font-family", body);
      expect(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
    }
  }
});

test("every published encyclopedia article distinguishes its lead from reading text at 200%", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const published = worldArticleEntries.filter(
    ({ status }) => status === "published",
  );

  for (const { slug } of published) {
    await test.step(slug, async () => {
      await page.goto(`${base}/world/${slug}/`);
      await page.addStyleTag({ content: "html { font-size: 200%; }" });
      await page.evaluate(() => document.fonts.ready);

      const main = page.getByRole("main");
      const lead = main.locator("p.edem-type-lead");
      await expect(lead).toHaveCount(1);
      await expect(lead).toHaveCSS("font-family", display);
      await expect(
        main.locator(".edem-type-reading p:not(.edem-type-lead)").first(),
      ).toHaveCSS("font-family", body);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(320);
    });
  }
});

test("encyclopedia openings retain the illustrated and plain layouts", async ({
  page,
}) => {
  for (const [slug, hasCover] of [
    ["neurochip", true],
    ["northern-city", true],
    ["licenses", false],
    ["government", false],
  ] as const) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${base}/world/${slug}/`);
    const lead = page.getByRole("main").locator("p.edem-type-lead");
    await expect(lead).toHaveCSS("font-family", display);
    const cover = lead.locator("..").locator(":scope > figure");
    if (!hasCover) {
      await expect(cover).toHaveCount(0);
      continue;
    }
    await expect(cover).toHaveCSS("float", /^(inline-start|left)$/);
    await expect(cover.getByRole("img")).toBeVisible();

    await page.setViewportSize({ width: 320, height: 900 });
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    await expect(cover).toHaveCSS("float", "none");
    const coverBox = (await cover.boundingBox())!;
    const leadBox = (await lead.boundingBox())!;
    expect(leadBox.y).toBeGreaterThanOrEqual(coverBox.y + coverBox.height);
  }
});
