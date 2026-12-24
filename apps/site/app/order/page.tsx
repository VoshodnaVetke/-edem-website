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
  ControlBorder,
  Heading,
  Text,
  TextField,
} from "@edem/ui";
import { PageShell } from "../../components/layout/PageShell";
import deployment from "../../config/deployment.json";
import { socialLinks } from "../../config/social-links";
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
  TimingFields,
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
import requestForm from "../../styles/request-form.module.css";
import styles from "./order.module.css";

const telegram = "https://t.me/VoshodnaVetke";
const contactMessage = "Здравствуйте! Хочу обсудить заказ ролевой игры.";
const quickContact = `${telegram}?text=${encodeURIComponent(contactMessage)}`;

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
      contactMessage,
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
      setCopyStatus(
        "Текст скопирован. Отправьте его в Telegram. Заявка ещё не отправлена",
      );
    } catch {
      setCopyStatus(
        "Выделите текст и скопируйте его вручную. Заявка ещё не отправлена.",
      );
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
      title="Ролевая игра для вашей компании"
      headerClassName={styles.hero}
      description="Разрабатываем и проводим сюжетные ролевые игры для дней рождения, корпоративов и встреч с друзьями. Создаём сценарий, персонажей и игровые правила с учётом формата вашего мероприятия"
      intro={
        <>
          <div className={styles.stack}>
            <div className={styles.heroActions}>
              <ButtonLink
                className={requestForm.primary}
                href={quickContact}
                size="lg"
              >
                Обсудить игру
              </ButtonLink>
              <ButtonLink size="lg" href="#calculator">
                Рассчитать стоимость
              </ButtonLink>
            </div>
            <Text>
              Откроется Telegram. Дату, количество гостей и формат можно
              обсудить в переписке
            </Text>
            <div className={styles.contactLinks}>
              <a href={telegram}>Открыть Telegram без черновика</a>
              <a href={socialLinks.vk}>Открыть сообщество ВКонтакте</a>
            </div>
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
      <section aria-labelledby="deliverables-title" className={styles.stack}>
        <Heading id="deliverables-title">Что получает ваша компания</Heading>
        <Text>
          Мы разрабатываем сценарий, персонажей и правила, готовим игровые
          материалы и реквизит по выбранному тарифу и проводим игру.
        </Text>
        <ButtonLink href={siteHref("/games")}>
          Посмотреть примеры наших работ
        </ButtonLink>
      </section>

      <section aria-labelledby="occasions-title" className={styles.stack}>
        <Heading id="occasions-title">Поводы для игры</Heading>
        <div className={styles.four}>
          {occasions.map(({ id, title, text }) => (
            <article key={id} className={styles.panel}>
              <div className={styles.stack}>
                <Heading level={3}>{title}</Heading>
                {id === "birthday" && (
                  <Text variant="system" className={styles.accent}>
                    Скидка 10%
                  </Text>
                )}
                <Text>{text}</Text>
                <OrderButton
                  label={`Подготовить черновик — повод «${title}»`}
                  onClick={(event) =>
                    showForm(event, { key: "occasion", value: id })
                  }
                />
              </div>
            </article>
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
          <article
            className={`${styles.panel} ${styles.stack}`}
            data-framed-copy
          >
            <Heading level={3}>Участники и тариф</Heading>
            <EventFields choices={choices} update={update} calculator />
            <details className={styles.details}>
              <summary>Дополнительные настройки расчёта</summary>
              <div className={styles.stack}>
                <TimingFields choices={choices} update={update} today={today} />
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
              </div>
            </details>
          </article>
          <article
            className={`${styles.panel} ${styles.resultCard}`}
            data-framed-copy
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
              <Text>
                Расчёт предварительный. Доплаты за услуги вне тарифа
                согласовываются отдельно.
              </Text>
              <div className={styles.heroActions}>
                <ButtonLink
                  href={quickContact}
                  className={requestForm.primary}
                  size="lg"
                >
                  Обсудить игру
                </ButtonLink>
                <OrderButton
                  onClick={(event) =>
                    showForm(event, { key: "tier", value: tier.id })
                  }
                />
              </div>
            </div>
          </article>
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
        <div className={styles.heroActions}>
          <ButtonLink
            href={quickContact}
            className={requestForm.primary}
            size="lg"
          >
            Обсудить игру
          </ButtonLink>
          <OrderButton onClick={showForm} />
        </div>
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
              <Heading id="request-title">Черновик для Telegram</Heading>
              <Button size="sm" onClick={() => requestDialog.current?.close()}>
                Закрыть
              </Button>
            </div>
            <Text id="request-intro">
              Заполните только те поля, которые хотите включить в сообщение.
              Сайт подготовит текст на этой странице.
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
                <TextField label="Имя" name="name" autoComplete="name" />
                <TextField label="Телефон или Telegram" name="contact" />
              </div>
              <EventFields choices={choices} update={update} />
              <TimingFields choices={choices} update={update} today={today} />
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
              <Text>
                Если вы укажете контактные данные и отправите сообщение,
                мастерская будет использовать их для связи по вашему запросу.
              </Text>
              <div className={styles.stack}>
                <Text>
                  Скопируйте черновик, вставьте его в Telegram и отправьте
                  самостоятельно.
                </Text>
                <Button type="submit" size="lg" className={requestForm.primary}>
                  Подготовить текст
                </Button>
              </div>
            </form>
            {draft && (
              <div className={styles.upgrade}>
                <Text role="status">
                  Текст готов к копированию. Заявка ещё не отправлена.
                </Text>
                <label className={requestForm.field}>
                  Текст черновика
                  <span className={requestForm.control}>
                    <textarea readOnly value={draft} rows={8} />
                    <ControlBorder />
                  </span>
                </label>
                <div className={styles.heroActions}>
                  <Button onClick={copyDraft}>Скопировать текст</Button>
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
