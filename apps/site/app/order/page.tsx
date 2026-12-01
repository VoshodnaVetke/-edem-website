"use client";

import { useEffect, useState, type FormEvent, type MouseEvent } from "react";
import {
  Button,
  ButtonLink,
  Card,
  ControlBorder,
  Heading,
  Text,
  TextField,
} from "@edem/ui";
import { PageShell } from "../../components/layout/PageShell";
import deployment from "../../config/deployment.json";
import { siteHref } from "../../config/site-href";
import { extras, formats, occasions, tiers } from "./order-data";
import {
  CreativeFields,
  emptyChoices,
  EventFields,
  ExtraFields,
  FocusEditor,
  focusDescription,
  FormatIcon,
  SelectField,
  type OrderChoices,
} from "./OrderFields";
import {
  discountLimit,
  estimate,
  getDiscounts,
  getTiming,
  isIncluded,
  moscowDate,
  parseParticipants,
  rubles,
} from "./order-pricing";
import { Offers, ProcessAndFaq, Tariffs } from "./OrderSections";
import styles from "./order.module.css";

const frames = ["system", "asym", "double", "system"] as const;
const telegram = "https://t.me/VoshodnaVetke";

export default function OrderPage() {
  const [choices, setChoices] = useState(emptyChoices);
  const [today, setToday] = useState("");
  const [draft, setDraft] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  useEffect(() => setToday(moscowDate()), []);

  function update<Key extends keyof OrderChoices>(
    key: Key,
    value: OrderChoices[Key],
  ) {
    setChoices((current) => ({ ...current, [key]: value }));
    setDraft("");
    setCopyStatus("");
    if (key === "date") setToday(moscowDate());
  }

  const tierIndex = tiers.findIndex(({ id }) => id === choices.tier);
  const tier = tiers[Math.max(0, tierIndex)];
  const nextTier = tiers[Math.max(0, tierIndex) + 1];
  const participants = parseParticipants(choices.participants);
  const timing = today ? getTiming(today, choices.date) : "unknown";
  const applicableDiscounts = getDiscounts({
    birthday: choices.occasion === "birthday",
    early: timing === "early",
    returning: choices.returning,
    promo: choices.promo,
  });
  const totalDiscount = applicableDiscounts.reduce(
    (sum, discount) => sum + discount.percent,
    0,
  );
  const discountPercent = Math.min(discountLimit, totalDiscount);
  const result = participants
    ? estimate(tier, participants, discountPercent, timing === "rush")
    : null;
  const upgrade =
    nextTier && participants && result
      ? estimate(nextTier, participants, discountPercent, timing === "rush")
          .total - result.total
      : null;
  const requestedExtras = extras.filter(
    ({ id }) => choices.extras.includes(id) && !isIncluded(tier, id),
  );
  const includedExtras = extras.filter(({ id }) => isIncluded(tier, id));

  function prepareRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const occasion = occasions.find(({ id }) => id === choices.occasion);
    const format = formats.find(({ id }) => id === choices.format);
    const line = (label: string, value: string) =>
      value.trim() ? `${label}: ${value.trim()}` : "";
    const message = [
      "Здравствуйте! Хочу заказать ролевую игру в «Эдеме».",
      line("Имя", String(data.get("name") ?? "")),
      line("Телефон или Telegram", String(data.get("contact") ?? "")),
      line("Повод", occasion?.title ?? ""),
      line("Участники", participants?.toString() ?? ""),
      line("Дата", choices.date),
      line("Формат", format?.label ?? ""),
      line("Сеттинг", choices.setting),
      line("Тематика", choices.theme),
      line(
        "Игровой акцент",
        choices.focus ? focusDescription(choices.focus) : "",
      ),
      line("Тариф", choices.tier ? tier.name : ""),
      line(
        "Дополнительные услуги",
        requestedExtras.map(({ label }) => label).join(", "),
      ),
      line("Ориентировочный бюджет", String(data.get("budget") ?? "")),
      line("Промокод", choices.promo),
      choices.returning && "Повторный заказ: прошу подтвердить скидку.",
      line("Дополнительные пожелания", String(data.get("notes") ?? "")),
      result &&
        choices.tier &&
        `Предварительная стоимость игры: ${rubles(result.total)}.`,
    ]
      .filter(Boolean)
      .join("\n");
    setDraft(message);
    setCopyStatus("");
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopyStatus("Заявка скопирована.");
    } catch {
      setCopyStatus("Выделите текст заявки и скопируйте его вручную.");
    }
  }

  function showForm(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    if (!choices.tier) update("tier", tier.id);
  }

  return (
    <PageShell
      eyebrow="Индивидуальные ролевые игры в Москве"
      title="Ролевая игра, созданная для вас"
      headerClassName={styles.hero}
      description="Разрабатываем и проводим сюжетные ролевые игры для частных и корпоративных мероприятий. Любой сеттинг, уникальные персонажи и история, созданная специально для вашей компании."
      intro={
        <>
          <ul className={styles.keyPoints}>
            <li>Любой сеттинг</li>
            <li>Индивидуальный сценарий</li>
            <li>
              <strong>От {rubles(tiers[0].base)}</strong> + стоимость за
              участников
            </li>
            <li>Стандартный срок подготовки — один месяц</li>
          </ul>
          <div className={styles.heroActions}>
            <ButtonLink className={styles.primary} size="lg" href="#tariffs">
              Рассчитать стоимость
            </ButtonLink>
            <ButtonLink href="#request">Обсудить мероприятие</ButtonLink>
          </div>
          <figure className={styles.heroPhoto}>
            <img
              src={`${deployment.basePath}/images/games/parad-tehnologiy/0004.webp`}
              width={1440}
              height={960}
              alt="Участники ролевой игры разговаривают в зале"
              fetchPriority="high"
            />
            <figcaption>Кадр с игры «Парад технологий»</figcaption>
          </figure>
        </>
      }
    >
      <section aria-labelledby="occasions-title" className={styles.stack}>
        <Heading id="occasions-title">Любой повод для новой истории</Heading>
        <div className={styles.four}>
          {occasions.map(({ id, title, text }, index) => (
            <Card key={id} frame={frames[index]} telemetry reveal={false}>
              <div className={styles.stack}>
                <Heading level={3}>{title}</Heading>
                {id === "birthday" && (
                  <Text variant="system" className={styles.accent}>
                    Скидка 10%
                  </Text>
                )}
                <Text>{text}</Text>
                <Button
                  aria-label={`Выбрать повод «${title}»`}
                  selected={choices.occasion === id}
                  onClick={() =>
                    update("occasion", choices.occasion === id ? "" : id)
                  }
                >
                  {choices.occasion === id ? "Повод выбран" : "Выбрать повод"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="preferences-title" className={styles.stack}>
        <Heading id="preferences-title">
          Вы определяете направление. Мы создаём историю.
        </Heading>
        <Text>
          Мы не ограничиваемся готовыми сценариями или собственной вселенной.
          Каждая игра разрабатывается индивидуально с учётом ваших пожеланий.
        </Text>
        <Card frame="system" telemetry reveal={false}>
          <div className={styles.stack}>
            <div className={styles.two}>
              <div className={styles.stack}>
                <Heading level={3}>Сеттинг</Heading>
                <Text>
                  Киберпанк, фэнтези, научная фантастика, исторические эпохи,
                  современность, постапокалипсис или ваш собственный мир.
                </Text>
              </div>
              <div className={styles.stack}>
                <Heading level={3}>Тематика</Heading>
                <Text>
                  Детективы, политические интриги, криминальные истории,
                  приключения, корпоративные конфликты и другие сюжетные
                  направления.
                </Text>
              </div>
            </div>
            <CreativeFields choices={choices} update={update} />
            <fieldset className={styles.fieldset}>
              <legend>Формат</legend>
              <div className={styles.formatChoices}>
                {formats.map(({ id, label }) => (
                  <Button
                    key={id}
                    selected={choices.format === id}
                    onClick={() =>
                      update("format", choices.format === id ? "" : id)
                    }
                  >
                    <FormatIcon format={id} />
                    {label.replace(/\.$/, "")}
                  </Button>
                ))}
              </div>
            </fieldset>
            <FocusEditor
              focus={choices.focus}
              onChange={(focus) => update("focus", focus)}
            />
          </div>
        </Card>
        <ButtonLink href={siteHref("/games")}>
          Посмотреть примеры наших работ
        </ButtonLink>
      </section>

      <Tariffs selected={choices.tier} onSelect={(id) => update("tier", id)} />
      <Offers />

      <section
        id="calculator"
        aria-labelledby="calculator-title"
        className={styles.stack}
      >
        <Heading id="calculator-title">
          Рассчитайте стоимость вашей игры
        </Heading>
        <Text>
          Укажите основные параметры мероприятия и узнайте предварительную
          стоимость разработки и проведения.
        </Text>
        <div className={styles.calculator}>
          <Card frame="system" telemetry reveal={false}>
            <div className={styles.stack}>
              <Heading level={3}>Параметры мероприятия</Heading>
              <EventFields
                choices={choices}
                update={update}
                today={today}
                calculator
              />
              {today && choices.date && choices.date < today && (
                <Text>Выберите дату сегодня или позже.</Text>
              )}
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={choices.returning}
                  onChange={(event) =>
                    update("returning", event.target.checked)
                  }
                />
                Повторный заказ
              </label>
              <TextField
                label="Промокод"
                value={choices.promo}
                onChange={(event) => update("promo", event.target.value)}
              />
              <Text>
                Промокод, повторный заказ и накопленную реферальную скидку
                подтверждает мастерская.
              </Text>
              <ExtraFields choices={choices} update={update} tier={tier} />
              <Text>
                Возможность проведения мероприятия для выбранного количества
                участников подтверждает мастерская.
              </Text>
            </div>
          </Card>
          <Card
            frame="system"
            telemetry
            reveal={false}
            className={styles.resultCard}
          >
            <div className={styles.stack}>
              <Heading level={3}>Предварительная стоимость</Heading>
              <div className={styles.stack} aria-live="polite">
                {result ? (
                  <>
                    <Text className={styles.price}>{rubles(result.total)}</Text>
                    <Text>Около {rubles(result.perPerson)} на участника</Text>
                    <dl className={styles.breakdown}>
                      <div>
                        <dt>Фиксированная стоимость тарифа</dt>
                        <dd>{rubles(tier.base)}</dd>
                      </div>
                      <div>
                        <dt>За всех участников</dt>
                        <dd>{rubles(result.participantsCost)}</dd>
                      </div>
                      <div>
                        <dt>Базовая стоимость игры</dt>
                        <dd>{rubles(result.base)}</dd>
                      </div>
                      <div>
                        <dt>Сумма экономии ({discountPercent}%)</dt>
                        <dd>{rubles(result.savings)}</dd>
                      </div>
                      <div>
                        <dt>Надбавка за срочность</dt>
                        <dd>{rubles(result.surcharge)}</dd>
                      </div>
                    </dl>
                  </>
                ) : (
                  <Text>
                    Укажите количество участников. Тариф «{tier.name}» —{" "}
                    {rubles(tier.base)} + {rubles(tier.perPerson)} за участника.
                  </Text>
                )}
                {applicableDiscounts.length > 0 && (
                  <ul className={styles.list}>
                    {applicableDiscounts.map(
                      ({ id, title, percent, pending }) => (
                        <li key={id}>
                          {title}: −{percent}%
                          {pending && " · предварительно, до проверки"}
                        </li>
                      ),
                    )}
                  </ul>
                )}
                {totalDiscount > discountLimit && (
                  <Text>Применён предел общей скидки — {discountLimit}%.</Text>
                )}
                {choices.returning && choices.promo.trim() && (
                  <Text>
                    Промокод на первый заказ и скидка за повторный заказ не
                    суммируются.
                  </Text>
                )}
                {timing === "rush" && (
                  <Text>
                    Срочный заказ возможен после согласования сроков с
                    мастерской.
                  </Text>
                )}
              </div>
              {requestedExtras.length > 0 && (
                <div className={styles.stack}>
                  <Text>
                    <strong>Рассчитывается индивидуально</strong>
                  </Text>
                  <ul className={styles.list}>
                    {requestedExtras.map(({ id, label }) => (
                      <li key={id}>{label}</li>
                    ))}
                  </ul>
                </div>
              )}
              {includedExtras.length > 0 && (
                <Text>
                  Включено в тариф:{" "}
                  {includedExtras
                    .map(({ id }) =>
                      id === "photo" ? "фотосъёмка" : "видеосъёмка",
                    )
                    .join(", ")}
                  .
                </Text>
              )}
              {nextTier && upgrade !== null && participants && (
                <div className={styles.upgrade}>
                  <Text>
                    <strong>Переход на «{nextTier.name}»</strong>
                  </Text>
                  <Text>
                    +{rubles(upgrade)} за мероприятие · около{" "}
                    {rubles((upgrade + participants / 2n) / participants)} на
                    человека
                  </Text>
                  <Text>{nextTier.features.slice(0, 3).join(" ")}</Text>
                </div>
              )}
              <ButtonLink
                className={styles.primary}
                href="#request"
                onClick={showForm}
              >
                Обсудить заказ
              </ButtonLink>
            </div>
          </Card>
        </div>
      </section>

      <ProcessAndFaq />

      <section
        id="request"
        aria-labelledby="request-title"
        className={styles.stack}
      >
        <Card
          frame="system"
          telemetry
          reveal={false}
          className={styles.requestCard}
        >
          <div className={styles.stack}>
            <Heading id="request-title">Создадим вашу историю</Heading>
            <Text>
              Расскажите о вашем мероприятии. Мы обсудим детали, предложим
              концепцию и согласуем итоговую стоимость.
            </Text>
            <form
              className={styles.stack}
              aria-labelledby="request-title"
              onSubmit={prepareRequest}
              onChange={() => {
                setDraft("");
                setCopyStatus("");
              }}
            >
              <div className={styles.fields}>
                <TextField
                  label="Имя"
                  name="name"
                  autoComplete="name"
                  required
                />
                <TextField
                  label="Телефон или Telegram"
                  name="contact"
                  required
                />
              </div>
              <EventFields choices={choices} update={update} today={today} />
              <SelectField
                label="Формат игры"
                value={choices.format}
                onChange={(value) => update("format", value)}
              >
                <option value="">Не выбран</option>
                {formats.map(({ id, label }) => (
                  <option value={id} key={id}>
                    {label.replace(/\.$/, "")}
                  </option>
                ))}
              </SelectField>
              <CreativeFields choices={choices} update={update} />
              <Text>
                Игровой акцент:{" "}
                {choices.focus ? focusDescription(choices.focus) : "не указан"}.{" "}
                <a href="#game-focus">Указать баланс</a>
              </Text>
              <ExtraFields
                choices={choices}
                update={update}
                tier={tierIndex < 0 ? undefined : tier}
              />
              <div className={styles.fields}>
                <TextField label="Ориентировочный бюджет" name="budget" />
                <TextField
                  label="Промокод"
                  value={choices.promo}
                  onChange={(event) => update("promo", event.target.value)}
                />
              </div>
              <label className={styles.select}>
                Дополнительные пожелания
                <span className={styles.control}>
                  <textarea rows={4} name="notes" />
                  <ControlBorder />
                </span>
              </label>
              <label className={styles.check}>
                <input type="checkbox" required />
                Согласен на обработку указанных данных для связи по заявке после
                её отправки.
              </label>
              <div className={styles.stack}>
                <Text>
                  После заполнения скопируйте готовую заявку и отправьте её в
                  Telegram.
                </Text>
                <Button type="submit" size="lg" className={styles.primary}>
                  Подготовить заявку
                </Button>
              </div>
            </form>
            {draft && (
              <div className={styles.upgrade}>
                <Text role="status">
                  Заявка готова для отправки в Telegram.
                </Text>
                <label className={styles.select}>
                  Текст заявки
                  <span className={styles.control}>
                    <textarea readOnly value={draft} rows={8} />
                    <ControlBorder />
                  </span>
                </label>
                <div className={styles.heroActions}>
                  <Button onClick={copyDraft}>Скопировать заявку</Button>
                  <ButtonLink
                    href={telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Открыть Telegram
                  </ButtonLink>
                </div>
                {copyStatus && <Text role="status">{copyStatus}</Text>}
              </div>
            )}
          </div>
        </Card>
      </section>
    </PageShell>
  );
}
