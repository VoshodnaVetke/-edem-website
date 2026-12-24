import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the order calculator applies eligible discounts and carries choices into the request", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-01-31T12:00:00Z"));
  await page.goto("/-edem-website/order/");
  const calculator = page.getByRole("region", {
    name: "Рассчитайте стоимость вашей игры",
  });
  await expect(calculator.getByLabel("Желаемая дата")).toBeHidden();
  await calculator
    .getByText("Дополнительные настройки расчёта", { exact: true })
    .click();
  const date = calculator.getByLabel("Желаемая дата");
  await expect(date).toHaveAttribute("min", "2026-01-31");
  await expect(page.locator("#tariffs + #calculator")).toBeVisible();
  await expect(
    page
      .locator("#expenses-title")
      .locator("..")
      .getByRole("heading", { name: "Скидки до 20% на любой тариф" }),
  ).toBeVisible();
  const dialog = page.getByRole("dialog", { name: "Черновик для Telegram" });
  const form = dialog.getByRole("form", { name: "Черновик для Telegram" });
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("button", { name: /^Подготовить черновик — повод/ }),
  ).toHaveCount(4);
  await expect(
    page.getByRole("button", { name: /^Подготовить черновик — тариф/ }),
  ).toHaveCount(4);
  const birthdayButton = page.getByRole("button", {
    name: "Подготовить черновик — повод «День рождения»",
  });
  await birthdayButton.click();
  await expect(dialog).toBeVisible();
  await expect(form.getByLabel("Повод мероприятия")).toHaveValue("birthday");
  await page.keyboard.press("Escape");
  await expect(birthdayButton).toBeFocused();
  const economyButton = page.getByRole("button", {
    name: "Подготовить черновик — тариф «Эконом»",
  });
  await economyButton.click();
  await expect(dialog).toBeVisible();
  await expect(form.getByLabel("Тариф", { exact: true })).toHaveValue(
    "economy",
  );
  await expect(form.getByLabel("Повод мероприятия")).toHaveValue("birthday");
  await page.keyboard.press("Escape");
  await expect(economyButton).toBeFocused();

  const result = calculator.getByRole("article").nth(1);
  await calculator
    .getByRole("spinbutton", { name: "Количество участников" })
    .fill("20");
  await date.fill("2026-02-27");
  await expect(result.getByText(/^23\s750\s₽$/)).toBeVisible();
  await expect(result.getByText(/около 285\s₽ на человека/)).toBeVisible();

  await date.fill("2026-02-28");
  await expect(result.getByText(/^22\s500\s₽$/)).toBeVisible();
  await date.fill("2026-03-31");
  await calculator.getByLabel("Промокод").fill("FRIEND");
  await expect(result.getByText(/^20\s000\s₽$/)).toBeVisible();
  await expect(
    result.getByText(/По рекомендации: −5%.*до проверки/),
  ).toBeVisible();
  await calculator.getByLabel("Повторный заказ").check();
  await expect(result.getByText(/По рекомендации: −5%/)).toHaveCount(0);
  await expect(
    result.getByText("Применён предел общей скидки — 20%."),
  ).toBeVisible();

  await calculator.getByLabel("Тариф", { exact: true }).selectOption("vip");
  await expect(
    calculator.getByRole("checkbox", { name: /Требуется фотограф/ }),
  ).toBeChecked();
  await expect(
    calculator.getByRole("checkbox", { name: /Требуется видеограф/ }),
  ).toBeDisabled();
  await calculator.getByLabel("Требуется площадка").check();
  await expect(result.getByText("Рассчитывается индивидуально")).toBeVisible();
  await expect(result.getByText(/^72\s000\s₽$/)).toBeVisible();

  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Подготовить черновик", exact: true }),
  ).toHaveCount(2);
  const formats = page.getByRole("region", { name: "Форматы игры" });
  await expect(
    page
      .getByRole("main")
      .getByRole("link", { name: "Посмотреть примеры наших работ" }),
  ).toBeVisible();
  await expect(formats.locator("summary")).toHaveCount(4);
  const active = formats.getByText(/страйкбол, пейнтбол, мягкие мечи/);
  const tabletop = formats.getByText(/не вставая из-за стола/);
  await expect(active).toBeHidden();
  await formats.getByText("Активная командная игра", { exact: true }).click();
  await expect(active).toBeVisible();
  await formats
    .locator("summary")
    .filter({ hasText: "Настольная ролевая игра (ДНД)" })
    .press("Enter");
  await expect(tabletop).toBeVisible();
  await expect(active).toBeHidden();
  const orderButton = calculator.getByRole("button", {
    name: "Подготовить черновик",
  });
  await orderButton.scrollIntoViewIfNeeded();
  const scrollBefore = await page.evaluate(() => scrollY);
  await orderButton.click();
  await expect(dialog).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(scrollBefore);
  await form.getByText("Параметры игры", { exact: true }).click();
  await form
    .getByLabel("Формат игры")
    .selectOption({ label: "Настольная ролевая игра (ДНД)" });
  await form
    .getByRole("checkbox", { name: "Указать предпочтительный баланс" })
    .check();
  const social = form.getByRole("slider", {
    name: "Социальное взаимодействие",
  });
  await social.press("End");
  await expect(social).toHaveValue("5");
  const sliders = form.getByRole("slider");
  await expect(sliders).toHaveCount(3);
  const points = await sliders.evaluateAll((sliders) =>
    sliders.map((slider) => Number((slider as HTMLInputElement).value)),
  );
  expect(points.reduce((sum, point) => sum + point, 0)).toBe(10);

  await expect(form.getByLabel("Повод мероприятия")).toHaveValue("birthday");
  await expect(form.getByLabel("Тариф", { exact: true })).toHaveValue("vip");
  await expect(form.getByLabel("Промокод")).toHaveValue("FRIEND");
  await expect(form.getByLabel("Количество участников")).toHaveValue("20");
  await form.getByLabel("Имя", { exact: true }).fill("Тест");
  await form.getByLabel("Телефон или Telegram").fill("@test");
  await form.getByRole("button", { name: "Подготовить текст" }).click();

  const draft = page.getByRole("textbox", { name: "Текст черновика" });
  await expect(draft).toHaveValue(/Повод: День рождения/);
  await expect(draft).toHaveValue(/Формат: Настольная ролевая игра \(ДНД\)/);
  await expect(draft).toHaveValue(/Социальное взаимодействие: 5\/5/);
  await expect(draft).toHaveValue(/Дополнительные услуги: Требуется площадка/);
  await expect(draft).toHaveValue(/Предварительная стоимость игры: 72\s000\s₽/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(orderButton).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(scrollBefore);
  await page
    .getByRole("region", { name: "Готовы обсудить игру?" })
    .getByRole("button", { name: "Подготовить черновик" })
    .click();
  await expect(dialog).toBeVisible();
  await expect(form.getByLabel("Имя", { exact: true })).toHaveValue("Тест");
  await dialog.getByRole("button", { name: "Закрыть" }).click();
  await expect(dialog).toBeHidden();
});

test("request forms keep shared controls and readable mobile actions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/-edem-website/order/");
  const primary = page.getByRole("link", { name: "Обсудить игру" }).first();
  const secondary = page.getByRole("link", { name: "Рассчитать стоимость" });
  await expect(primary).toHaveCSS("font-size", "14px");
  await expect(secondary).toHaveCSS("font-size", "14px");
  expect((await primary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page
    .getByRole("button", { name: "Подготовить черновик", exact: true })
    .first()
    .click();
  const orderDialog = page.getByRole("dialog");
  await expect(orderDialog).toBeVisible();
  const select = page
    .getByRole("combobox", { name: "Повод мероприятия" })
    .last();
  await select.focus();
  await expect(select).toBeFocused();
  await expect(select).toHaveCSS("min-block-size", "48px");
  const fieldFont = await select.evaluate(
    (element) => getComputedStyle(element).fontFamily,
  );

  await page.goto("/-edem-website/collaboration/");
  const collaborationButton = page
    .getByRole("button", { name: "Оставить заявку" })
    .first();
  await collaborationButton.click();
  const collaborationDialog = page.getByRole("dialog");
  const comment = collaborationDialog.getByRole("textbox", {
    name: "Что ещё нам стоит знать?",
  });
  await comment.focus();
  await expect(comment).toBeFocused();
  await expect(comment).toHaveCSS("min-block-size", "48px");
  await expect(comment).toHaveCSS("font-family", fieldFont);
});

test("quick contact and the local draft keep personal data out of Telegram links", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw new DOMException("Clipboard unavailable", "NotAllowedError");
        },
      },
    });
  });
  await page.goto("/-edem-website/order/");
  const quick = page.getByRole("link", { name: "Обсудить игру", exact: true });
  await expect(quick).toHaveCount(3);
  for (const link of await quick.all()) {
    const url = new URL((await link.getAttribute("href"))!);
    expect(url.origin + url.pathname).toBe("https://t.me/VoshodnaVetke");
    expect([...url.searchParams]).toEqual([
      ["text", "Здравствуйте! Хочу обсудить заказ ролевой игры."],
    ]);
  }
  const draftButtons = page.getByRole("button", {
    name: /^Подготовить черновик/,
  });
  await expect(draftButtons).toHaveCount(10);
  const primaryFill = await quick
    .first()
    .evaluate((element) =>
      getComputedStyle(element).getPropertyValue("--edem-surface-fill"),
    );
  for (const button of await draftButtons.all()) {
    await expect(button).not.toHaveCSS("--edem-surface-fill", primaryFill);
  }
  await expect(
    page.getByRole("link", { name: "Открыть Telegram без черновика" }),
  ).toHaveAttribute("href", "https://t.me/VoshodnaVetke");
  await expect(
    page.getByRole("link", { name: "Открыть сообщество ВКонтакте" }),
  ).toHaveAttribute("href", "https://vk.ru/grandeden");

  const examples = page.getByRole("table", {
    name: "Примеры расчёта без скидок и доплат",
  });
  await expect(examples.getByRole("row")).toHaveCount(5);
  for (const [name, ten, twenty] of [
    ["Эконом", "20 000", "25 000"],
    ["Стандарт", "24 000", "31 000"],
    ["Премиум", "32 000", "41 000"],
    ["VIP", "70 000", "90 000"],
  ]) {
    const row = examples
      .getByRole("row")
      .filter({ has: page.getByRole("rowheader", { name, exact: true }) });
    await expect(row.getByRole("cell")).toHaveText([ten + " ₽", twenty + " ₽"]);
  }

  await page
    .getByRole("button", { name: "Подготовить черновик", exact: true })
    .last()
    .click();
  const dialog = page.getByRole("dialog", { name: "Черновик для Telegram" });
  const prepare = dialog.getByRole("button", { name: "Подготовить текст" });
  await prepare.click();
  const draft = dialog.getByRole("textbox", { name: "Текст черновика" });
  await expect(draft).toHaveValue(
    "Здравствуйте! Хочу обсудить заказ ролевой игры.",
  );
  await dialog.getByLabel("Телефон или Telegram").fill("@test-local");
  await dialog.getByLabel("Дополнительные пожелания").fill("Тестовый текст");
  await prepare.click();
  await expect(draft).toHaveValue(/@test-local[\s\S]*Тестовый текст/);
  const external = dialog.getByRole("link", {
    name: "Открыть Telegram",
    exact: true,
  });
  await expect(external).toHaveAttribute("href", "https://t.me/VoshodnaVetke");
  await dialog.getByRole("button", { name: "Скопировать текст" }).click();
  await expect(
    dialog.getByText(
      "Выделите текст и скопируйте его вручную. Заявка ещё не отправлена.",
    ),
  ).toBeVisible();
  await expect(draft).not.toBeEditable();
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {};
  });
  await dialog.getByRole("button", { name: "Скопировать текст" }).click();
  await expect(
    dialog.getByText(
      "Текст скопирован. Отправьте его в Telegram. Заявка ещё не отправлена",
    ),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/order\/$/);
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toContain("@test-local");
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toContain("Тестовый текст");
});

test("order controls reflow at seven widths with enlarged text", async ({
  page,
}) => {
  await page.goto("/-edem-website/order/");
  for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const size of [100, 200]) {
      const zoom = await page.addStyleTag({
        content: `html {font-size: ${size}%}`,
      });
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        `${width}px / ${size}%`,
      ).toBe(width);
      const primary = page
        .getByRole("link", { name: "Обсудить игру", exact: true })
        .first();
      expect((await primary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await zoom.evaluate((node) => node.parentNode?.removeChild(node));
    }
  }

  const accessibility = await new AxeBuilder({ page })
    .include("main")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("capture the order page for visual review", async ({ page }, testInfo) => {
  test.setTimeout(60_000);
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["mobile", 390, 844],
  ] as const) {
    await page.setViewportSize({ width, height });
    if (process.env.EDEM_ORDER_BASE_URL) {
      await page.goto(process.env.EDEM_ORDER_BASE_URL);
      if (process.env.EDEM_ORDER_BASE_REVISION) {
        await expect(
          page.locator('meta[name="edem-revision"]'),
        ).toHaveAttribute("content", process.env.EDEM_ORDER_BASE_REVISION);
      }
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: testInfo.outputPath(`before-order-${name}.png`),
      });
      await page
        .locator("#calculator")
        .evaluate((node) => node.scrollIntoView({ block: "start" }));
      await page.screenshot({
        path: testInfo.outputPath(`before-order-${name}-calculator.png`),
      });
    }
    await page.goto("/-edem-website/order/");
    await page.evaluate(() => document.fonts.ready);
    for (const image of await page.locator("main img:visible").all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((img: HTMLImageElement) => img.decode());
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      path: testInfo.outputPath(`after-order-${name}.png`),
    });
    await page.screenshot({
      fullPage: true,
      path: testInfo.outputPath(`after-order-${name}-full-page.png`),
    });
    await page
      .locator("#request-action-title")
      .evaluate((node) => node.scrollIntoView({ block: "center" }));
    await page.screenshot({
      path: testInfo.outputPath(`after-order-${name}-final-cta.png`),
    });
    const calculator = page.locator("#calculator");
    await calculator
      .getByRole("spinbutton", { name: "Количество участников" })
      .fill("20");
    await calculator
      .getByLabel("Тариф", { exact: true })
      .selectOption("standard");
    await calculator.evaluate((node) =>
      node.scrollIntoView({ block: "start" }),
    );
    await page.screenshot({
      path: testInfo.outputPath(`after-order-${name}-calculator.png`),
    });
    await calculator
      .getByRole("button", { name: "Подготовить черновик" })
      .click();
    const dialog = page.getByRole("dialog", { name: "Черновик для Telegram" });
    await dialog.getByRole("button", { name: "Подготовить текст" }).click();
    await dialog
      .getByRole("textbox", { name: "Текст черновика" })
      .scrollIntoViewIfNeeded();
    await page.screenshot({
      path: testInfo.outputPath(`after-order-${name}-draft.png`),
    });
  }
});

test("the order export includes canonical and social metadata in raw HTML", async ({
  request,
}) => {
  const response = await request.get("/-edem-website/order/");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  const url = "https://voshodnavetke.github.io/-edem-website/order/";
  const title = "Ролевые игры на заказ в Москве — Эдем";
  const description =
    "Разрабатываем и проводим живые ролевые игры для дней рождения, компаний друзей и корпоративов. На сайте — форматы и калькулятор стоимости.";
  for (const tag of [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}"`,
    `<link rel="canonical" href="${url}"`,
    `<meta property="og:url" content="${url}"`,
    `<meta property="og:title" content="${title}"`,
    `<meta property="og:description" content="${description}"`,
    '<meta property="og:image" content="https://voshodnavetke.github.io/-edem-website/images/games/kazn-ognya-vechnogo.webp"',
  ]) {
    expect(html).toContain(tag);
  }
});
