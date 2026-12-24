"use client";

import { ButtonLink, Heading, Layout, LinkCard, Text } from "@edem/ui";
import { SiteBreadcrumbs } from "../components/layout/SiteBreadcrumbs";
import { UpcomingGameCard } from "../components/layout/UpcomingGameCard";
import deployment from "../config/deployment.json";
import { order } from "../config/navigation";
import { gameArchiveCover, games, photoPath } from "../config/past-games";
import { siteHref } from "../config/site-href";
import { socialLinks } from "../config/social-links";
import { useUpcomingGame } from "../config/use-upcoming-game";
import { GamePreviewTags } from "./games/GameTagList";
import styles from "./home.module.css";

const portfolio = [
  [
    "kazino-mefisa",
    "Встреча представителей высшего общества, авантюристов и людей, привыкших жить вне закона, в загадочном казино Помпей.",
  ],
  [
    "parad-tehnologiy",
    "Выставка, где корпорации, изобретатели и инвесторы борются за поддержку разработок.",
  ],
  [
    "teni-vostochnogo-goroda",
    "Борьба за власть внутри расколовшегося наркокартеля «Мьянма».",
  ],
] as const;

const featuredGames = portfolio.flatMap(([slug, description]) => {
  const game = games.find((entry) => entry.slug === slug);
  return game ? [{ game, description }] : [];
});

const steps = [
  [
    "Получаете персонажа",
    "Знакомитесь с его биографией, целями и игровой ситуацией.",
  ],
  [
    "Разбираетесь в правилах",
    "Мастера объясняют устройство игры и доступные действия.",
  ],
  [
    "Начинаете действовать",
    "Общаетесь, ищете информацию, принимаете решения и используете механики.",
  ],
  [
    "Игра приходит к финалу",
    "Исход складывается из действий участников и установленных правил.",
  ],
] as const;

const features = [
  [
    "Персонажи со своими интересами",
    "У персонажей есть биография, цели и отношения.",
  ],
  ["Свобода действий", "Вы выбираете способ достижения цели в рамках правил."],
  [
    "Игровые системы",
    "Экономика, технологии, голосования и другие механики в зависимости от сценария.",
  ],
  [
    "Живое взаимодействие",
    "Персонажи знакомятся, спорят, договариваются, принимают решения.",
  ],
] as const;

const faq = [
  [
    "Подойдёт ли игра новичкам?",
    "Выбирайте игры, рассчитанные на новичков. Мастера объяснят правила.",
  ],
  [
    "Нужно ли заучивать реплики?",
    "Нет. Вы сами решаете, что говорить и как действовать.",
  ],
  [
    "Можно ли прийти одному?",
    "Да, на открытую игру можно прийти самостоятельно.",
  ],
  [
    "Нужно ли готовиться заранее?",
    "Для игр, рассчитанных на новичков, достаточно предоставленных материалов.",
  ],
  ["Сколько длится игра?", "Кабинетные игры обычно длятся 2–3 часа."],
  [
    "Когда проходят открытые игры?",
    "Мы проводим их нерегулярно. Анонсы публикуем в социальных сетях мастерской.",
  ],
  [
    "Можно ли заказать игру в другом сеттинге?",
    "Да, сюжет может происходить в другом вымышленном мире.",
  ],
] as const;

export function HomePage() {
  const upcomingGame = useUpcomingGame();

  return (
    <main
      id="main-content"
      tabIndex={-1}
      data-commercial-home
      className={styles.page}
    >
      <Layout className={styles.home}>
        <section aria-labelledby="page-title" className={styles.hero}>
          <div className={styles.breadcrumbs}>
            <SiteBreadcrumbs current="Главная" isHome />
          </div>
          <div className={styles.heroGrid}>
            <div className={`${styles.copy} ${styles.heroCopy}`}>
              <Text variant="lead" className={styles.eyebrow}>
                Мастерская ролевых игр „Эдем“
              </Text>
              <Heading level={1} id="page-title">
                Живые сюжетные ролевые игры в Москве
              </Heading>
              <Text variant="lead" className={styles.heroLead}>
                Вы получаете персонажа и личные цели. Договаривайтесь,
                соперничайте или объединяйтесь с другими игроками — ваши решения
                определяют, что произойдёт.
              </Text>
              <Text>
                Проводим открытые игры и создаём индивидуальные сценарии для
                вашей компании.
              </Text>
              <div className={styles.actions}>
                <ButtonLink
                  href={order.href}
                  size="lg"
                  className={styles.heroPrimary}
                >
                  Заказать игру
                </ButtonLink>
                <a className={styles.secondary} href="#announcements">
                  Смотреть анонсы
                </a>
              </div>
            </div>
            <img
              className={styles.heroPhoto}
              src={`${photoPath}/parad-tehnologiy/0055.webp`}
              alt="Участники игры «Парад технологий» беседуют за столом"
              width={1440}
              height={960}
              fetchPriority="high"
            />
          </div>
          <ul className={styles.highlights}>
            <li>Кабинетные игры — обычно 2–3 часа</li>
            <li>Авторские сценарии</li>
            <li>Собственные игровые системы</li>
          </ul>
        </section>

        <section aria-labelledby="example-title" className={styles.editorial}>
          <div className={styles.copy}>
            <Heading id="example-title">Что происходит на игре</Heading>
            <Text>
              Представьте, что вы — представитель технологической корпорации на
              закрытой выставке. Вам нужно найти инвестора для своей разработки.
              Конкуренты предлагают альтернативные технологии, журналисты ищут
              компромат, а потенциальные партнёры выдвигают собственные условия.
            </Text>
            <Text>
              Вы можете договориться о финансировании, объединиться с
              конкурентом или попытаться сорвать чужую сделку. В зависимости от
              принятых решений изменится положение вашей корпорации. Все
              остальные участники — такие же игроки со своими интересами.
            </Text>
          </div>
          <figure className={styles.figure}>
            <img
              src={`${photoPath}/parad-tehnologiy/0098.webp`}
              alt="Трое участников игры «Парад технологий» смотрят на документы на столе"
              width={1440}
              height={960}
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              Иллюстративная ситуация по мотивам игры „Парад технологий“
            </figcaption>
          </figure>
        </section>

        <section aria-labelledby="process-title" className={styles.copy}>
          <Heading id="process-title">Как проходит игра</Heading>
          <ol className={styles.steps}>
            {steps.map(([title, copy]) => (
              <li key={title}>
                <Heading level={3}>{title}</Heading>
                <Text>{copy}</Text>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="portfolio-title" className={styles.copy}>
          <Heading id="portfolio-title">Прошедшие игры</Heading>
          <div className={styles.portfolio}>
            {featuredGames.map(({ game, description }) => (
              <LinkCard
                key={game.slug}
                href={siteHref(`/games/${game.slug}`)}
                frame={game.frame === "double" ? "asym" : game.frame}
                reveal={false}
                className={styles.gameCard}
              >
                <div className={styles.gameCopy}>
                  <img
                    src={gameArchiveCover(game)}
                    alt=""
                    width={1440}
                    height={960}
                    loading="lazy"
                    decoding="async"
                  />
                  <Heading level={3}>{game.title}</Heading>
                  <GamePreviewTags tagIds={game.tagIds} />
                  <Text>{description}</Text>
                </div>
              </LinkCard>
            ))}
          </div>
          <div className={styles.actions}>
            <ButtonLink href={siteHref("/games")}>
              Все прошедшие игры
            </ButtonLink>
          </div>
        </section>

        <section
          aria-labelledby="features-title"
          className={styles.featureSection}
        >
          <Heading id="features-title">Как устроены наши игры</Heading>
          <dl className={styles.features}>
            {features.map(([title, copy]) => (
              <div key={title}>
                <dt>
                  <strong className="edem-type-accent">{title}</strong>
                </dt>
                <dd>
                  <Text>{copy}</Text>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className={styles.paths}>
          <section aria-labelledby="open-title" className={styles.copy}>
            <Heading id="open-title">Открытые игры</Heading>
            <Text>
              Мы периодически проводим игры по вселенной „Эдем“. На них можно
              прийти самостоятельно или вместе с друзьями. Даты, условия участия
              и особенности конкретной игры публикуем в анонсах.
            </Text>
            <div className={styles.actions}>
              <a className={styles.secondary} href="#announcements">
                Смотреть анонсы
              </a>
            </div>
          </section>
          <section aria-labelledby="order-title" className={styles.copy}>
            <Heading id="order-title">Игра для вашей компании</Heading>
            <Text>
              Разрабатываем индивидуальные ролевые игры для дней рождения,
              корпоративов, встреч друзей и тематических мероприятий. Подбираем
              сюжет, создаём персонажей, разрабатываем правила, готовим игровые
              материалы и проводим мероприятие. Сюжет может быть связан с Эдемом
              или происходить в другом вымышленном мире.
            </Text>
            <div className={styles.actions}>
              <ButtonLink href={order.href}>Заказать игру</ButtonLink>
            </div>
          </section>
        </div>

        <section aria-labelledby="world-title" className={styles.editorial}>
          <div className={styles.copy}>
            <Heading id="world-title">
              Мир, который меняется от игры к игре
            </Heading>
            <Text>
              Эдем — авторская вселенная будущего, в которой высокие технологии
              соседствуют с религией, а государство, корпорации и другие
              организации борются за влияние. Наши открытые игры связаны общей
              хронологией. События одной игры могут становиться предпосылками
              для следующей, а решения персонажей — частью истории мира.
            </Text>
            <div className={styles.actions}>
              <ButtonLink href={siteHref("/world")}>
                Познакомиться со вселенной
              </ButtonLink>
            </div>
          </div>
          <img
            className={styles.editorialPhoto}
            src={`${deployment.basePath}/images/world/articles/founding-of-edem.jpg`}
            alt="Жители города на иллюстрации к истории основания Эдема"
            width={1280}
            height={721}
            loading="lazy"
            decoding="async"
          />
        </section>

        <section aria-labelledby="team-title" className={styles.editorial}>
          <div className={styles.copy}>
            <Heading id="team-title">Кто создаёт наши игры</Heading>
            <Text>
              „Эдем“ — команда авторов, игровых мастеров и разработчиков. Мы
              создаём сценарии и персонажей, придумываем и тестируем правила,
              разрабатываем собственные игровые системы и приложение. В наших
              проектах сюжет и механики проектируются вместе: правила
              определяют, какие возможности есть у персонажей и как их действия
              влияют на игру.
            </Text>
            <div className={styles.actions}>
              <ButtonLink href={siteHref("/about")}>Наша команда</ButtonLink>
            </div>
          </div>
          <img
            className={styles.editorialPhoto}
            src={`${photoPath}/kazn-ognya-vechnogo/0973.webp`}
            alt="Кадр с игры «Казнь Огня Вечного»"
            width={1440}
            height={960}
            loading="lazy"
            decoding="async"
          />
        </section>

        <section aria-labelledby="faq-title" className={styles.copy}>
          <Heading id="faq-title">Частые вопросы</Heading>
          <div className={styles.faq}>
            {faq.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <Text>{answer}</Text>
              </details>
            ))}
            <details>
              <summary>Где посмотреть цены и условия?</summary>
              <Text>
                Тарифы и условия указаны{" "}
                <a href={order.href}>на странице заказа</a>.
              </Text>
            </details>
          </div>
        </section>

        <section
          id="announcements"
          aria-labelledby="announcements-title"
          className={`${styles.copy} ${styles.contact}`}
        >
          <Heading id="announcements-title">Анонсы и контакты</Heading>
          {upcomingGame ? (
            <UpcomingGameCard game={upcomingGame} />
          ) : (
            <Text>
              Сейчас нет открытой регистрации. Новые игры анонсируем в
              социальных сетях мастерской.
            </Text>
          )}
          <div className={styles.actions}>
            <ButtonLink href={socialLinks.telegram}>Telegram</ButtonLink>
            <a className={styles.secondary} href={socialLinks.vk}>
              ВКонтакте
            </a>
          </div>
        </section>
      </Layout>
    </main>
  );
}
