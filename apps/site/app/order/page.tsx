"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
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
import {
  OrderButton,
  PricingNotes,
  ProcessAndFaq,
  Tariffs,
} from "./OrderSections";
import layout from "../../styles/page-layout.module.css";
import requestForm from "../../styles/request-form.module.css";
import styles from "./order.module.css";

const frames = ["system", "asym", "double", "system"] as const;
const telegram = "https://t.me/VoshodnaVetke";

export default function OrderPage() {
  const [choices, setChoices] = useState(emptyChoices);
  const [today, setToday] = useState("");
  const [draft, setDraft] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const requestDialog = useRef<HTMLDialogElement>(null);
  const requestOpener = useRef<HTMLButtonElement>(null);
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

  function showForm(
    event: MouseEvent<HTMLButtonElement>,
    selection?: { key: "occasion" | "tier"; value: string },
  ) {
    const dialog = requestDialog.current;
    if (!dialog || dialog.open) return;
    if (selection && choices[selection.key] !== selection.value) {
      update(selection.key, selection.value);
    }
    requestOpener.current = event.currentTarget;
    dialog.showModal();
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
              <strong className="edem-type-accent">
                От {rubles(tiers[0].base)}
              </strong>{" "}
              + стоимость за участников
            </li>
            <li>Стандартный срок подготовки — один месяц</li>
          </ul>
          <div className={`${styles.heroActions} ${styles.heroCtas}`}>
            <OrderButton onClick={showForm} />
            <ButtonLink size="lg" href="#tariffs">
              Рассчитать стоимость
            </ButtonLink>
          </div>
          <figure className={styles.heroPhoto}>
            <img
              src={`${deployment.basePath}/images/games/kazn-ognya-vechnogo.webp`}
              width={1600}
              height={1066}
              alt="Четыре участника в образах персонажей позируют на красном диване"
              fetchPriority="high"
            />
            <figcaption>Обложка игры «Казнь Огня Вечного»</figcaption>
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
                <OrderButton
                  label={`Заказать игру — повод «${title}»`}
                  onClick={(event) =>
                    showForm(event, { key: "occasion", value: id })
                  }
                />
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="preferences-title" className={styles.stack}>
        <Heading id="preferences-title">Форматы игры</Heading>
        <ul className={styles.formatList}>
          {formats.map(({ id, label, description }) => (
            <li key={id}>
              <details name="order-formats" className={styles.formatCard}>
                <summary>
                  <FormatIcon format={id} />
                  <span>{label}</span>
                </summary>
                <Text>{description}</Text>
              </details>
            </li>
          ))}
        </ul>
        <ButtonLink href={siteHref("/games")}>
          Посмотреть примеры наших работ
        </ButtonLink>
      </section>

      <Tariffs
        onRequest={(event, tierId) =>
          showForm(event, { key: "tier", value: tierId })
        }
      />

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
          <Card
            frame="system"
            telemetry
            reveal={false}
            className={layout.frameClearance}
          >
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
                подтверждает мастерская.{" "}
                <a href="#discounts-title">Как получить скидку</a>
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
              <OrderButton
                onClick={(event) =>
                  showForm(event, { key: "tier", value: tier.id })
                }
              />
            </div>
          </Card>
        </div>
      </section>

      <PricingNotes />
      <ProcessAndFaq />

      <section aria-labelledby="request-action-title" className={styles.stack}>
        <Heading id="request-action-title">Готовы обсудить игру?</Heading>
        <Text>
          Расскажите о мероприятии. Мы обсудим идею, формат и итоговую
          стоимость.
        </Text>
        <OrderButton onClick={showForm} />
      </section>

      <dialog
        id="request"
        ref={requestDialog}
        aria-labelledby="request-title"
        aria-describedby="request-intro"
        className={`edem-dialog ${requestForm.dialog}`}
        onClose={() => requestOpener.current?.focus({ preventScroll: true })}
      >
        <ControlBorder />
        <div className={`edem-dialog__body ${requestForm.body}`}>
          <div className={styles.stack}>
            <div className={requestForm.header}>
              <Heading id="request-title">Создадим вашу историю</Heading>
              <Button size="sm" onClick={() => requestDialog.current?.close()}>
                Закрыть
              </Button>
            </div>
            <Text id="request-intro">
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
              <details className={styles.details}>
                <summary>Параметры игры</summary>
                <div className={styles.stack}>
                  <SelectField
                    label="Формат игры"
                    value={choices.format}
                    onChange={(value) => update("format", value)}
                  >
                    <option value="">Не выбран</option>
                    {formats.map(({ id, label }) => (
                      <option value={id} key={id}>
                        {label}
                      </option>
                    ))}
                  </SelectField>
                  <CreativeFields choices={choices} update={update} />
                  <FocusEditor
                    focus={choices.focus}
                    onChange={(focus) => update("focus", focus)}
                  />
                </div>
              </details>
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
              <label className={requestForm.field}>
                Дополнительные пожелания
                <span className={requestForm.control}>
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
                <Button type="submit" size="lg" className={requestForm.primary}>
                  Подготовить заявку
                </Button>
              </div>
            </form>
            {draft && (
              <div className={styles.upgrade}>
                <Text role="status">
                  Заявка готова для отправки в Telegram.
                </Text>
                <label className={requestForm.field}>
                  Текст заявки
                  <span className={requestForm.control}>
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
        </div>
      </dialog>
    </PageShell>
  );
}
