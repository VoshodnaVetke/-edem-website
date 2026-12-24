import type { MouseEvent, MouseEventHandler } from "react";
import { Button, ButtonLink, Heading, Text } from "@edem/ui";
import {
  discounts,
  discountConditions,
  expenses,
  faq,
  referralConditions,
  stages,
  tiers,
} from "./order-data";
import {
  discountLimit,
  estimate,
  isIncluded,
  rubles,
  rushPercent,
} from "./order-pricing";
import requestForm from "../../styles/request-form.module.css";
import styles from "./order.module.css";

function List({ items }: { items: readonly string[] }) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function OrderButton({
  label,
  onClick,
}: {
  label?: string;
  onClick: MouseEventHandler<HTMLButtonElement>;
}) {
  return (
    <Button
      size="lg"
      className={requestForm.primary}
      aria-haspopup="dialog"
      aria-controls="request"
      aria-label={label}
      onClick={onClick}
    >
      Подготовить черновик
    </Button>
  );
}

export function Tariffs({
  onRequest,
}: {
  onRequest: (event: MouseEvent<HTMLButtonElement>, tier: string) => void;
}) {
  return (
    <section
      id="tariffs"
      aria-labelledby="tariffs-title"
      className={styles.stack}
    >
      <Heading id="tariffs-title">Выберите уровень вашего мероприятия</Heading>
      <Text>
        Каждый тариф включает индивидуальную разработку и проведение полноценной
        ролевой игры. Тарифы отличаются продолжительностью, количеством
        реквизита, антуражем и дополнительными услугами.
      </Text>
      <div className={styles.four}>
        {tiers.map((tier, index) => (
          <article
            key={tier.id}
            className={styles.tier}
            data-featured={tier.id === "standard"}
          >
            <div className={styles.tierBody}>
              <Heading level={3}>{tier.name}</Heading>
              {tier.id === "standard" && (
                <Text variant="system" className={styles.accent}>
                  Оптимальный вариант
                </Text>
              )}
              <Text className={styles.price}>{rubles(tier.base)}</Text>
              <Text>+ {rubles(tier.perPerson)} за участника</Text>
              <Text>
                <strong className="edem-type-accent">{tier.duration}</strong>
              </Text>
              {index > 0 && (
                <Text>Всё из тарифа «{tiers[index - 1].name}», а также</Text>
              )}
              <ul className={styles.list}>
                {tier.features.map((feature, i) => (
                  <li key={feature}>
                    {tier.id === "premium" && i === 0 ? (
                      <strong className={`edem-type-accent ${styles.accent}`}>
                        {feature}
                      </strong>
                    ) : (
                      feature
                    )}
                  </li>
                ))}
              </ul>
              <OrderButton
                label={`Подготовить черновик — тариф «${tier.name}»`}
                onClick={(event) => onRequest(event, tier.id)}
              />
            </div>
          </article>
        ))}
      </div>
      <table className={styles.examples}>
        <caption>Примеры расчёта без скидок и доплат</caption>
        <thead>
          <tr>
            <th scope="col">Тариф</th>
            <th scope="col">10 участников</th>
            <th scope="col">20 участников</th>
          </tr>
        </thead>
        <tbody>
          {tiers.map((tier) => (
            <tr key={tier.id}>
              <th scope="row">{tier.name}</th>
              {[10n, 20n].map((participants) => (
                <td key={participants.toString()}>
                  {rubles(estimate(tier, participants, 0, false).total)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Text>
        Количество участников в примерах служит для расчёта. Возможность
        проведения подтверждает мастерская.
      </Text>
      <Text>
        Все цены предварительные. Итоговая стоимость утверждается после
        согласования технического задания и сметы.
      </Text>
      <Text>
        Аренда площадки, снаряжение для страйкбола и пейнтбола, кейтеринг и
        услуги сверх выбранного тарифа оплачиваются отдельно.{" "}
        <a href="#expenses-title">Подробнее о доплатах</a>.
      </Text>
      <ButtonLink href="#calculator">К калькулятору</ButtonLink>
      <details className={styles.details}>
        <summary>Сравнить тарифы</summary>
        <div
          className={styles.tableScroll}
          tabIndex={0}
          role="region"
          aria-label="Таблица сравнения тарифов"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Комплектация</th>
                {tiers.map((tier) => (
                  <th scope="col" key={tier.id}>
                    {tier.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Разработка и проведение</th>
                {tiers.map((tier) => (
                  <td key={tier.id}>
                    {rubles(tier.base)} + {rubles(tier.perPerson)} за участника
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Продолжительность</th>
                {tiers.map((tier) => (
                  <td key={tier.id}>{tier.duration}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">
                  Сценарий, персонажи, игровые материалы и базовый реквизит
                </th>
                {tiers.map((tier) => (
                  <td key={tier.id}>Включены</td>
                ))}
              </tr>
              <tr>
                <th scope="row">
                  Тематический реквизит и костюмные аксессуары
                </th>
                {tiers.map((tier) => (
                  <td key={tier.id}>
                    {tier.id === "economy" ? "Отдельно" : "Включены"}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Репортажная фотосъёмка</th>
                {tiers.map((tier) => (
                  <td key={tier.id}>
                    {isIncluded(tier, "photo") ? "Включена" : "Отдельно"}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">
                  Персонализированные приглашения и памятные награды
                </th>
                {tiers.map((tier) => (
                  <td key={tier.id}>
                    {isIncluded(tier, "photo") ? "Включены" : "Отдельно"}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Оформление площадки, фотозона и видеосъёмка</th>
                {tiers.map((tier) => (
                  <td key={tier.id}>
                    {isIncluded(tier, "video") ? "Включены" : "Отдельно"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

function PricingOffers() {
  const referral = discounts.find(({ id }) => id === "referral")!;

  return (
    <aside
      className={styles.pricingOffers}
      aria-labelledby="discounts-title"
      data-framed-copy
    >
      <Heading level={3} id="discounts-title">
        Скидки до <span className={styles.accent}>{discountLimit}%</span> на
        любой тариф
      </Heading>
      <ul className={styles.discountGrid}>
        {discounts.map(({ id, title, percent, text }) => (
          <li key={id}>
            <strong className={`edem-type-accent ${styles.discountValue}`}>
              −{percent}%
            </strong>
            <strong className="edem-type-accent">{title}</strong>
            <Text>{text}</Text>
          </li>
        ))}
      </ul>
      <Text>
        <strong className={styles.accent}>Бонус за рекомендацию.</strong> После
        игры вы получите промокод. Друг получит скидку {referral.percent}% на
        первый заказ, а вам начислим ещё {referral.percent}% на следующую игру
        после проведения его оплаченного мероприятия.
      </Text>
      <details className={styles.details}>
        <summary>Условия скидок и реферальной программы</summary>
        <div className={styles.stack}>
          <List items={discountConditions} />
          <List items={referralConditions} />
          <Text>
            Промокоды выдаёт и проверяет мастерская. До проверки скидка
            предварительная.
          </Text>
        </div>
      </details>
    </aside>
  );
}

export function PricingNotes() {
  return (
    <section className={styles.stack} aria-labelledby="expenses-title">
      <Heading id="expenses-title">Доплаты и сроки подготовки</Heading>
      <PricingOffers />
      <div className={styles.two}>
        <div className={styles.pricingNote} data-framed-copy>
          <Heading level={3}>Что оплачивается отдельно?</Heading>
          <List items={expenses} />
          <Text>
            Фотосъёмка включена в «Премиум» и VIP, видеосъёмка — в VIP.
            Дополнительные расходы согласовываем заранее.
          </Text>
        </div>
        <div className={styles.pricingNote} data-framed-copy>
          <Heading level={3}>Когда можно провести игру?</Heading>
          <Text>
            <strong className="edem-type-accent">От одного месяца</strong> —
            стандартный срок подготовки.
          </Text>
          <Text>
            <strong className="edem-type-accent">Менее месяца</strong> — доплата{" "}
            {rushPercent}% от исходной стоимости игры. Срочный заказ зависит от
            масштаба игры и загруженности мастерской. Надбавка не
            распространяется на отдельно оплачиваемые услуги.
          </Text>
        </div>
      </div>
    </section>
  );
}

export function ProcessAndFaq() {
  return (
    <>
      <section aria-labelledby="stages-title" className={styles.stack}>
        <Heading id="stages-title">От вашей идеи до готовой игры</Heading>
        <ol className={styles.timeline}>
          {stages.map(({ title, text }) => (
            <li key={title}>
              <strong className="edem-type-accent">{title}</strong>
              <Text>{text}</Text>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="faq-title" className={styles.stack}>
        <Heading id="faq-title">Часто задаваемые вопросы</Heading>
        {faq.map(({ question, answer }) => (
          <details className={styles.details} key={question}>
            <summary>{question}</summary>
            <Text>{answer}</Text>
          </details>
        ))}
      </section>
    </>
  );
}
