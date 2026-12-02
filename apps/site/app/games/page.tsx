"use client";

import { SiteBreadcrumbs } from "../../components/layout/SiteBreadcrumbs";
import { SiteTriangle } from "../../components/layout/SiteTriangle";
import {
  ButtonLink,
  Card,
  Frame,
  Grid,
  Heading,
  LinkCard,
  Text,
} from "@edem/ui";
import { useId } from "react";
import { PageShell } from "../../components/layout/PageShell";
import deployment from "../../config/deployment.json";
import { gameArchiveCover, games, photoPath } from "../../config/past-games";
import { siteHref } from "../../config/site-href";
import { useUpcomingGame } from "../../config/use-upcoming-game";
import { UpcomingGameCard } from "../../components/layout/UpcomingGameCard";
import layout from "../../styles/page-layout.module.css";
import { GameTagList } from "./GameTagList";
import styles from "./games.module.css";

const previewTagIds = ["chamber", "moscow", "16-plus"] as const;

export default function GamesPage() {
  const upcomingGame = useUpcomingGame();
  const teamPhotoClip = useId();

  return (
    <PageShell
      title="Истории, которые мы пишем вместе"
      breadcrumbs={<SiteBreadcrumbs current="Наши игры" />}
      description="Мы создаём мир, его правила и конфликты, но не решаем, чем всё закончится. Здесь каждый персонаж может изменить ход истории, независимо от своего положения, а решения игроков оставляют след в мире и определяют его будущее."
    >
      {upcomingGame && <UpcomingGameCard game={upcomingGame} />}

      <section aria-labelledby="past-games">
        <Heading id="past-games" className={layout.sectionHeading}>
          Прошедшие игры
        </Heading>
        <Grid>
          {games.map((game) => (
            <LinkCard
              telemetry
              key={game.slug}
              href={siteHref(`/games/${game.slug}`)}
              frame={game.frame}
              reveal={false}
              className={`edem-span--half ${styles.gameCard}`}
              cover={
                <div className={styles.cover}>
                  <img src={gameArchiveCover(game)} alt="" />
                </div>
              }
            >
              <div className={styles.caption}>
                <h3 className="edem-type-h2">{game.title}</h3>
                <GameTagList tagIds={previewTagIds} compact />
              </div>
            </LinkCard>
          ))}
        </Grid>
      </section>

      <section aria-labelledby="games-team">
        <Card
          frame="double"
          className={styles.teamCard}
          telemetry
          reveal={false}
        >
          <Grid>
            <div className={`edem-span--half ${styles.teamPhoto}`}>
              <img
                src={`${photoPath}/kazn-ognya-vechnogo/0973.webp`}
                alt="Кадр с игры «Казнь Огня Вечного»"
                loading="lazy"
                style={{ clipPath: `url("#${teamPhotoClip}")` }}
              />
              <Frame variant="asym" mediaClipId={teamPhotoClip} />
            </div>
            <div
              className={`edem-span--half ${layout.cardBody} ${styles.teamCopy}`}
            >
              <Heading id="games-team">За историями стоят люди</Heading>
              <Text>
                Мы пишем сценарии, придумываем персонажей и создаём правила, по
                которым живёт Эдем.
              </Text>
              <div className={layout.actions}>
                <ButtonLink href={siteHref("/about")} size="lg">
                  Познакомиться с мастерской группой{" "}
                  <SiteTriangle direction="right" />
                </ButtonLink>
              </div>
            </div>
          </Grid>
        </Card>
      </section>
    </PageShell>
  );
}
