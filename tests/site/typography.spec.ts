import { expect, test } from "@playwright/test";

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
  await expect(page.getByText(/^Станьте детективом/)).toHaveCSS(
    "font-family",
    display,
  );
  await expect(page.getByText(/^Вы становитесь персонажем/)).toHaveCSS(
    "font-family",
    body,
  );
  await expect(
    page.getByText("сами определяете, чем закончится история.", {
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
          name: route === "/order/" ? "Заказать игру" : "Оставить заявку",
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
