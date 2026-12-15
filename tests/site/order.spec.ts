import { expect, test } from "@playwright/test";

test("the order calculator applies eligible discounts and carries choices into the request", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-01-31T12:00:00Z"));
  await page.goto("/-edem-website/order/");
  const calculator = page.getByRole("region", {
    name: "Рассчитайте стоимость вашей игры",
  });
  const date = calculator.getByLabel("Желаемая дата");
  await expect(date).toHaveAttribute("min", "2026-01-31");
  await expect(page.locator("#tariffs + #calculator")).toBeVisible();
  await expect(
    page
      .locator("#tariffs")
      .getByRole("heading", { name: "Скидки до 20% на любой тариф" }),
  ).toBeVisible();
  const dialog = page.getByRole("dialog", { name: "Создадим вашу историю" });
  const form = dialog.getByRole("form", { name: "Создадим вашу историю" });
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("button", { name: /^Заказать игру — повод/ }),
  ).toHaveCount(4);
  await expect(
    page.getByRole("button", { name: /^Заказать игру — тариф/ }),
  ).toHaveCount(4);
  const birthdayButton = page.getByRole("button", {
    name: "Заказать игру — повод «День рождения»",
  });
  await birthdayButton.click();
  await expect(dialog).toBeVisible();
  await expect(form.getByLabel("Повод мероприятия")).toHaveValue("birthday");
  await page.keyboard.press("Escape");
  await expect(birthdayButton).toBeFocused();
  const economyButton = page.getByRole("button", {
    name: "Заказать игру — тариф «Эконом»",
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
    page.getByRole("button", { name: "Заказать игру", exact: true }),
  ).toHaveCount(3);
  const formats = page.getByRole("region", { name: "Форматы игры" });
  await expect(
    formats.getByRole("link", { name: "Посмотреть примеры наших работ" }),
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
  const orderButton = calculator.getByRole("button", { name: "Заказать игру" });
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
  await form.getByLabel(/Согласен на обработку/).check();
  await form.getByRole("button", { name: "Подготовить заявку" }).click();

  const draft = page.getByRole("textbox", { name: "Текст заявки" });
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
    .getByRole("button", { name: "Заказать игру" })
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
  const primary = page
    .getByRole("button", { name: "Заказать игру", exact: true })
    .first();
  const secondary = page.getByRole("link", { name: "Рассчитать стоимость" });
  await expect(primary).toHaveCSS("font-size", "14px");
  await expect(secondary).toHaveCSS("font-size", "14px");
  expect((await primary.boundingBox())!.y).toBeLessThan(
    (await secondary.boundingBox())!.y,
  );
  const primaryColor = await primary.evaluate(
    (button) => getComputedStyle(button).color,
  );
  await primary.click();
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
  await expect(collaborationButton).toHaveCSS("color", primaryColor);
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
