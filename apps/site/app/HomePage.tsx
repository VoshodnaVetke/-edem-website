"use client";

import {
  ButtonLink,
  Card,
  Frame,
  Grid,
  Heading,
  Layout,
  LinkCard,
  Rail,
  Text,
} from "@edem/ui";
import { useId, type ComponentProps } from "react";
import { SiteBreadcrumbs } from "../components/layout/SiteBreadcrumbs";
import { UpcomingGameCard } from "../components/layout/UpcomingGameCard";
import deployment from "../config/deployment.json";
import { gameReviews } from "../config/game-reviews";
import { order } from "../config/navigation";
import { gameArchiveCover, games, photoPath } from "../config/past-games";
import { siteHref } from "../config/site-href";
import { socialLinks } from "../config/social-links";
import { useUpcomingGame } from "../config/use-upcoming-game";
import layout from "../styles/page-layout.module.css";
import { GamePreviewTags } from "./games/GameTagList";
import { tiers } from "./order/order-data";
import { discountLimit, rubles } from "./order/order-pricing";
import styles from "./home.module.css";

const featuredSlugs = [
  "kazino-mefisa",
  "parad-tehnologiy",
  "teni-vostochnogo-goroda",
];
const featuredGames = featuredSlugs.flatMap((slug) =>
  games.filter((game) => game.slug === slug),
);
const startingTier = tiers[0];

const format = [
  [
    "У каждого своя история",
    "Вы получаете персонажа с собственной биографией, целями, секретами и отношениями с другими героями.",
  ],
  [
    "Вы свободны в своих действиях",
    "Договаривайтесь, расследуйте, рискуйте, создавайте союзы или действуйте самостоятельно.",
  ],
  [
    "Финал зависит от вас",
    "Мы создаём мир, его правила и исходную ситуацию. Чем всё закончится, решают игроки.",
  ],
] as const;

const experiences = [
  [
    "Станьте кем-то другим",
    "Примерьте роль влиятельного руководителя, авантюриста, дипломата, преступника или героя фантастического мира.",
  ],
  [
    "Раскройте чужие секреты",
    "Разгадайте загадку раньше остальных, распознайте обман или переиграйте соперника. Никогда не знаешь, что скрывается за следующим разговором.",
  ],
  [
    "Попробуйте действовать иначе",
    "Заключите неожиданный союз, рискните ради своей цели или измените сторону в решающий момент. Посмотрите, к чему приведёт этот выбор.",
  ],
  [
    "Узнайте людей с новой стороны",
    "Друзья могут стать соперниками, а незнакомцы — союзниками. Общие цели и секреты сближают людей, которые иначе могли бы даже не заговорить.",
  ],
  [
    "Станьте причиной перемен",
    "Решение одного персонажа может изменить расстановку сил и повлиять на судьбу других героев.",
  ],
  [
    "Получите историю, которую захочется рассказать",
    "Неожиданные союзы, раскрытые тайны и трудные решения дают повод обсуждать игру ещё долго после финала.",
  ],
] as const;

const firstGame = [
  [
    "Не нужно учить текст",
    "У персонажа есть история и цели. Вы сами решаете, что говорить и как поступать.",
  ],
  [
    "Не нужно знать все правила заранее",
    "Перед игрой мы знакомим участников с правилами и помогаем разобраться в процессе.",
  ],
  [
    "Можно прийти одному",
    "У персонажей уже есть связи и причины взаимодействовать. Знакомиться с другими игроками можно прямо в игре.",
  ],
  [
    "Не нужно изучать всю вселенную",
    "Всё необходимое вы получите в материалах персонажа и вводной к конкретной игре.",
  ],
] as const;

function HomePhoto(props: ComponentProps<"img">) {
  const clipId = useId();
  return (
    <div className={styles.media}>
      <img {...props} style={{ clipPath: `url("#${clipId}")` }} />
      <Frame variant="asym" mediaClipId={clipId} />
    </div>
  );
}

function TopicCards({
  topics,
  span,
}: {
  topics: readonly (readonly [string, string])[];
  span: "half" | "third";
}) {
  return (
    <Grid>
      {topics.map(([title, copy]) => (
        <Card
          telemetry
          key={title}
          className={`edem-span--${span} ${styles.panel} ${layout.frameClearance}`}
        >
          <div className={layout.cardBody}>
            <Heading level={3}>{title}</Heading>
            <Text>{copy}</Text>
          </div>
        </Card>
      ))}
    </Grid>
  );
}

export function HomePage() {
  const upcomingGame = useUpcomingGame();
  const reviews = gameReviews.slice(0, 5);

  return (
    <main id="main-content" tabIndex={-1} className={layout.page}>
      <Layout className={styles.home}>
        {upcomingGame && <UpcomingGameCard game={upcomingGame} />}

        <section aria-labelledby="page-title" className={layout.stack}>
          <SiteBreadcrumbs current="Главная" isHome />
          <div className={styles.split}>
            <div className={layout.stack}>
              <Text variant="lead" className={styles.accent}>
                Живые ролевые игры в Москве
              </Text>
              <Heading level={1} id="page-title">
                Проживите историю, которую{" "}
                <span className={styles.accent}>создаёте сами</span>
              </Heading>
              <Text variant="lead">
                Станьте детективом, влиятельным политиком, главой преступной
                организации или героем совершенно другого мира.
              </Text>
              <Text>
                Вы становитесь персонажем, принимаете решения, раскрываете
                тайны, заводите союзников и{" "}
                <strong>сами определяете, чем закончится история.</strong>
              </Text>
              <Text>
                Участвуйте в наших играх или закажите мероприятие для своей
                компании.
              </Text>
              <div className={styles.actions}>
                <ButtonLink href={order.href} size="lg">
                  {order.label}
                </ButtonLink>
                <a href="#how-it-works">Узнать больше</a>
              </div>
            </div>
            <HomePhoto
              src={`${photoPath}/parad-tehnologiy/0055.webp`}
              alt="Участники игры «Парад технологий» беседуют за столом"
              width={1440}
              height={960}
              fetchPriority="high"
            />
          </div>
        </section>

        <section
          id="how-it-works"
          aria-labelledby="format-title"
          className={layout.stack}
        >
          <div className={styles.split}>
            <div className={layout.stack}>
              <Heading id="format-title">
                Как в кино. Только{" "}
                <span className={styles.accent}>вы решаете</span>, что
                произойдёт дальше.
              </Heading>
              <Text variant="lead">
                Представьте, что вы оказались на закрытом приёме, где решается
                судьба крупной корпорации. У каждого гостя свои цели, интересы и
                секреты. Кто-то ищет союзников, кто-то скрывает преступление, а
                кто-то уже готовит заговор.
              </Text>
              <Text>
                У вас тоже есть <strong>собственная роль.</strong> И только вам
                решать, как её сыграть.
              </Text>
            </div>
            <HomePhoto
              src={`${photoPath}/kazn-ognya-vechnogo/0653.webp`}
              alt="Двое участников разговаривают на игре «Казнь Огня Вечного»"
              width={1440}
              height={960}
              loading="lazy"
              decoding="async"
            />
          </div>
          <TopicCards topics={format} span="third" />
          <Rail>
            <Text variant="lead">
              Здесь нет единственного правильного решения.{" "}
              <strong>Есть только ваши решения и их последствия.</strong>
            </Text>
          </Rail>
        </section>

        <section aria-labelledby="experiences-title" className={layout.stack}>
          <div className={styles.split}>
            <div className={layout.stack}>
              <Heading id="experiences-title">Больше, чем просто игра</Heading>
              <Text variant="lead">
                На несколько часов привычная жизнь остаётся за пределами
                игрового мира. Здесь вы можете попробовать то, для чего в
                обычной жизни редко появляется возможность.
              </Text>
            </div>
            <HomePhoto
              src={`${photoPath}/ad-na-zemle/0347.webp`}
              alt="Разговор персонажей на игре «Ад на земле»"
              width={1440}
              height={961}
              loading="lazy"
              decoding="async"
            />
          </div>
          <TopicCards topics={experiences} span="third" />
        </section>

        <section aria-labelledby="first-game-title" className={layout.stack}>
          <Card
            telemetry
            className={`${styles.panel} ${styles.firstGameIntro}`}
          >
            <div className={layout.cardBody}>
              <Heading id="first-game-title">
                Чтобы стать героем,{" "}
                <span className={styles.accent}>не нужно быть актёром</span>
              </Heading>
              <Text variant="lead">
                Никогда не участвовали в ролевых играх? Для знакомства с
                форматом не нужны актёрское образование, заученные реплики или
                многолетний игровой опыт.
              </Text>
            </div>
          </Card>
          <TopicCards topics={firstGame} span="half" />
          <Text>
            Для знакомства с форматом выбирайте игры, рассчитанные на новичков.
            В индивидуальных мероприятиях мы учитываем опыт вашей компании при
            разработке сценария.
          </Text>
        </section>

        {featuredGames.length > 0 && (
          <section aria-labelledby="stories-title" className={layout.stack}>
            <Heading id="stories-title">Истории, которые уже случились</Heading>
            <Text variant="lead">
              От закрытых встреч криминальных авторитетов до масштабных
              корпоративных противостояний. Посмотрите, какие истории уже
              создали наши игроки.
            </Text>
            <Grid>
              {featuredGames.map((game) => (
                <LinkCard
                  telemetry
                  key={game.slug}
                  href={siteHref(`/games/${game.slug}`)}
                  frame={game.frame}
                  className={`edem-span--third ${styles.storyCard} ${layout.frameClearance}`}
                >
                  <div className={layout.cardBody}>
                    <img
                      className={styles.storyCover}
                      src={gameArchiveCover(game)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                    <Heading level={3}>{game.title}</Heading>
                    <GamePreviewTags tagIds={game.tagIds} />
                    <Text>{game.summary.split("\n\n")[0]}</Text>
                  </div>
                </LinkCard>
              ))}
            </Grid>
            <div className={styles.actions}>
              <ButtonLink href={siteHref("/games")}>
                Посмотреть все игры
              </ButtonLink>
            </div>
          </section>
        )}

        {reviews.length >= 3 && (
          <section aria-labelledby="reviews-title" className={layout.stack}>
            <Heading id="reviews-title">Истории глазами участников</Heading>
            <Text variant="lead">
              У каждого персонажа своя версия событий. У каждого игрока — свои
              впечатления.
            </Text>
            <Grid>
              {reviews.map((review) => {
                const game = games.find(({ slug }) => slug === review.gameSlug);
                return (
                  <Card
                    telemetry
                    key={review.id}
                    className={`edem-span--third ${styles.panel}`}
                  >
                    <figure className={styles.review}>
                      <blockquote>
                        <Text>{review.quote}</Text>
                      </blockquote>
                      {(review.author || game) && (
                        <figcaption>
                          {[review.author, game?.title]
                            .filter(Boolean)
                            .join(" · ")}
                        </figcaption>
                      )}
                    </figure>
                  </Card>
                );
              })}
            </Grid>
          </section>
        )}

        <section aria-labelledby="participate" className={layout.stack}>
          <Heading id="participate">
            Следующая история может стать вашей
          </Heading>
          <Grid>
            <Card
              telemetry
              frame="double"
              accent="cyan"
              className={`edem-span--intro ${styles.panel} ${layout.frameClearance}`}
            >
              <div className={layout.cardBody}>
                <Heading level={3}>
                  Ваша компания. Ваш мир. Ваша история.
                </Heading>
                <Text>
                  Устройте необычный день рождения, корпоратив, встречу с
                  друзьями или тематическое мероприятие.
                </Text>
                <Text>
                  Мы придумаем сюжет и персонажей специально для вашей компании,
                  разработаем правила, подготовим материалы и проведём игру.
                </Text>
                <ul className={styles.offerFeatures}>
                  <li>
                    <strong className="edem-type-accent">Любой сеттинг</strong>
                  </li>
                  <li>
                    <strong className="edem-type-accent">
                      Индивидуальная разработка
                    </strong>
                  </li>
                  <li>Организация игры под ключ</li>
                  <li>Скидки до {discountLimit}%</li>
                </ul>
                <Text variant="lead">
                  <strong>
                    От {rubles(startingTier.base)} +{" "}
                    {rubles(startingTier.perPerson)} за участника
                  </strong>
                </Text>
                <div className={styles.actions}>
                  <ButtonLink href={order.href} size="lg">
                    {order.label}
                  </ButtonLink>
                  <a href={`${order.href}#tariffs`}>Тарифы и условия</a>
                </div>
              </div>
            </Card>
            <Card
              telemetry
              className={`edem-span--aside ${styles.panel} ${layout.frameClearance}`}
            >
              <div className={layout.cardBody}>
                <Heading level={3}>Станьте частью нашего мира</Heading>
                <Text>
                  Участвуйте в открытых играх по авторской вселенной Эдема,
                  знакомьтесь с другими игроками, создавайте союзы и влияйте на
                  развитие общей истории.
                </Text>
                <div className={styles.actions}>
                  <ButtonLink
                    href={upcomingGame ? "#upcoming" : "#announcements"}
                  >
                    {upcomingGame
                      ? "Выбрать мероприятие"
                      : "Следить за анонсами"}
                  </ButtonLink>
                  <a href={siteHref("/games")}>Наши игры</a>
                </div>
              </div>
            </Card>
          </Grid>
        </section>

        <section aria-labelledby="world-title" className={styles.split}>
          <div className={layout.stack}>
            <Text variant="system" className={styles.accent}>
              Авторская вселенная «Эдем»
            </Text>
            <Heading id="world-title">
              Некоторые истории не заканчиваются
            </Heading>
            <Text>
              Эдем — мир будущего, где высокие технологии соседствуют с
              религией, корпорации борются за влияние, а за внешним порядком
              скрываются противоречия и тайны.
            </Text>
            <Text>
              <strong>История этого мира не написана окончательно.</strong>{" "}
              Решения игроков меняют судьбы персонажей, отношения между
              организациями и развитие событий.
            </Text>
            <Text variant="lead">
              Каждая открытая игра становится частью большой истории.{" "}
              <strong>И вы можете стать одним из её авторов.</strong>
            </Text>
            <div className={styles.actions}>
              <ButtonLink href={siteHref("/world")}>
                Исследовать вселенную
              </ButtonLink>
            </div>
          </div>
          <HomePhoto
            src={`${deployment.basePath}/images/world/articles/founding-of-edem.jpg`}
            alt="Жители города на иллюстрации к истории основания Эдема"
            width={1280}
            height={721}
            loading="lazy"
            decoding="async"
          />
        </section>

        <section
          id="announcements"
          aria-labelledby="announcements-title"
          className={layout.stack}
        >
          <Heading id="announcements-title">
            Не пропустите начало новой истории
          </Heading>
          <Text variant="lead">
            Следите за анонсами игр, новостями мастерской и событиями вселенной
            Эдема.
          </Text>
          <div className={styles.actions}>
            <ButtonLink href={socialLinks.telegram}>
              Следить за анонсами
            </ButtonLink>
            <a href={socialLinks.vk}>ВКонтакте</a>
            <a href={siteHref("/about")}>Познакомиться с командой</a>
          </div>
        </section>
      </Layout>
    </main>
  );
}
