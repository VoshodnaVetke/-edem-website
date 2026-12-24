"use client";

import { SiteBreadcrumbs } from "../../components/layout/SiteBreadcrumbs";
import { SiteTriangle } from "../../components/layout/SiteTriangle";
import { ButtonLink, Frame, Grid, Heading, LinkCard, Text } from "@edem/ui";
import { useId } from "react";
import { PageShell } from "../../components/layout/PageShell";
import deployment from "../../config/deployment.json";
import { gameArchiveCover, games, photoPath } from "../../config/past-games";
import { siteHref } from "../../config/site-href";
import { useUpcomingGame } from "../../config/use-upcoming-game";
import { UpcomingGameCard } from "../../components/layout/UpcomingGameCard";
import layout from "../../styles/page-layout.module.css";
import { GamePreviewTags } from "./GameTagList";
import styles from "./games.module.css";

export default function GamesPage() {
  const upcomingGame = useUpcomingGame();
  const teamPhotoClip = useId();

  return (
    <PageShell
      title="Наши игры"
      headerClassName={styles.archiveHeader}
      breadcrumbs={<SiteBreadcrumbs current="Наши игры" />}
      description="Архив проведённых ролевых игр мастерской „Эдем“: сценарии, игровые форматы и фотографии с мероприятий"
    >
      {upcomingGame && <UpcomingGameCard game={upcomingGame} />}

      <section aria-labelledby="past-games">
        <Heading id="past-games" className={layout.sectionHeading}>
          Прошедшие игры
        </Heading>
        <Grid>
          {games.map((game) => (
            <LinkCard
              key={game.slug}
              href={siteHref(`/games/${game.slug}`)}
              frame={game.frame === "double" ? "asym" : game.frame}
              reveal={false}
              className={`edem-span--half ${styles.gameCard} ${layout.frameClearance}`}
            >
              <div className={styles.caption}>
                <img
                  className={styles.archivePhoto}
                  src={gameArchiveCover(game)}
                  alt=""
                  width={1440}
                  height={960}
                  loading="lazy"
                  decoding="async"
                />
                <Heading level={3}>{game.title}</Heading>
                <GamePreviewTags tagIds={game.tagIds} />
              </div>
            </LinkCard>
          ))}
        </Grid>
      </section>

      <section aria-labelledby="games-team">
        <div className={styles.teamCard} data-framed-copy>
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
        </div>
      </section>
    </PageShell>
  );
}
