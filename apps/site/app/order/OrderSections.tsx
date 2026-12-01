import { Button, ButtonLink, Card, Heading, Text } from "@edem/ui";
import {
  discounts,
  discountConditions,
  expenses,
  faq,
  referralConditions,
  referralSteps,
  stages,
  tiers,
} from "./order-data";
import {
  discountLimit,
  isIncluded,
  rubles,
  rushPercent,
} from "./order-pricing";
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

export function Tariffs({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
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
          <Card
            key={tier.id}
            frame="system"
            accent={tier.id === "vip" ? "violet" : "cyan"}
            telemetry
            reveal={false}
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
                <strong>{tier.duration}</strong>
              </Text>
              {index > 0 && (
                <Text>Всё из тарифа «{tiers[index - 1].name}», а также</Text>
              )}
              <ul className={styles.list}>
                {tier.features.map((feature, i) => (
                  <li key={feature}>
                    {tier.id === "premium" && i === 0 ? (
                      <strong className={styles.accent}>{feature}</strong>
                    ) : (
                      feature
                    )}
                  </li>
                ))}
              </ul>
              <Button
                aria-label={`Выбрать тариф «${tier.name}»`}
                selected={selected === tier.id}
                onClick={() => onSelect(tier.id)}
              >
                {selected === tier.id ? "Тариф выбран" : "Выбрать тариф"}
              </Button>
            </div>
          </Card>
        ))}
      </div>
      <Text>
        Все цены предварительные. Итоговая стоимость утверждается после
        согласования технического задания и сметы.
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

export function Offers() {
  return (
    <>
      <section aria-labelledby="expenses-title" className={styles.stack}>
        <Heading id="expenses-title">Что оплачивается отдельно?</Heading>
        <Card telemetry reveal={false} frame="system">
          <div className={styles.stack}>
            <Text>
              В стоимость каждого тарифа входит разработка, подготовка и
              проведение игры. Дополнительные организационные расходы
              обсуждаются индивидуально и оплачиваются отдельно.
            </Text>
            <List items={expenses} />
            <Text>
              В тарифы «Премиум» и VIP входит работа фотографа. В тариф VIP
              также входит предусмотренная комплектацией видеосъёмка. Все
              дополнительные расходы согласовываются заранее.
            </Text>
          </div>
        </Card>
      </section>
      <section aria-labelledby="discounts-title" className={styles.stack}>
        <Heading id="discounts-title">Больше поводов — больше выгода</Heading>
        <Text>
          Суммируйте скидки и экономьте до {discountLimit}% стоимости игры.
        </Text>
        <div className={styles.four}>
          {discounts.map(({ id, title, percent, text }) => (
            <Card key={id} telemetry reveal={false} frame="system">
              <div className={styles.stack}>
                <Text className={styles.price}>−{percent}%</Text>
                <Heading level={3}>{title}</Heading>
                <Text>{text}</Text>
              </div>
            </Card>
          ))}
        </div>
        <List items={discountConditions} />
      </section>
      <section aria-labelledby="referral-title" className={styles.stack}>
        <Heading id="referral-title">Рекомендуйте нас друзьям</Heading>
        <Text>
          После проведения игры вы получите персональный промокод. Передайте его
          друзьям: они получат скидку 5% на первый заказ, а вы — дополнительные
          5% на следующее мероприятие.
        </Text>
        <ol className={styles.timeline}>
          {referralSteps.map(({ title, text }) => (
            <li key={title}>
              <strong>{title}</strong>
              <Text>{text}</Text>
            </li>
          ))}
        </ol>
        <details className={styles.details}>
          <summary>Условия программы</summary>
          <List items={referralConditions} />
          <Text>
            Промокоды выдаёт и проверяет мастерская. До проверки скидка
            предварительная.
          </Text>
        </details>
      </section>
      <section aria-labelledby="timing-title" className={styles.stack}>
        <Heading id="timing-title">Когда можно провести игру?</Heading>
        <div className={styles.two}>
          <Card frame="system" telemetry reveal={false}>
            <div className={styles.stack}>
              <Heading level={3}>Стандартный заказ</Heading>
              <Text className={styles.accent}>
                <strong>От одного месяца</strong>
              </Text>
              <Text>
                Стандартный срок разработки и подготовки индивидуальной игры.
                Без дополнительных надбавок.
              </Text>
            </div>
          </Card>
          <Card frame="asym" telemetry reveal={false}>
            <div className={styles.stack}>
              <Heading level={3}>Срочный заказ</Heading>
              <Text className={styles.accent}>
                <strong>Менее одного месяца</strong>
              </Text>
              <Text>
                Возможна ускоренная разработка. Доплата за срочность —{" "}
                {rushPercent}% от исходной стоимости тарифа. Возможность заказа
                зависит от масштаба мероприятия и загруженности мастерской.
                Надбавка не распространяется на отдельно оплачиваемые услуги.
              </Text>
            </div>
          </Card>
        </div>
      </section>
    </>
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
              <strong>{title}</strong>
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
