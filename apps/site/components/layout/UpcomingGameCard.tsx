"use client";

import {
  ButtonLink,
  Card,
  GameFocusDisplay,
  Grid,
  Heading,
  Text,
} from "@edem/ui";
import deployment from "../../config/deployment.json";
import type { UpcomingGame } from "../../config/upcoming-game";
import { GameTagList } from "../../app/games/GameTagList";
import { rubles } from "../../app/order/order-pricing";
import layout from "../../styles/page-layout.module.css";
import styles from "./UpcomingGameCard.module.css";

export function UpcomingGameCard({ game }: { game: UpcomingGame }) {
  return (
    <section
      id="upcoming"
      aria-labelledby="upcoming-game"
      className={layout.stack}
    >
      <Card telemetry reveal={false} className={layout.frameClearance}>
        <Grid>
          <img
            className={`edem-span--half ${styles.cover}`}
            src={`${deployment.basePath}${game.coverPath}`}
            alt=""
          />
          <div className={`edem-span--half ${layout.cardBody}`}>
            <Text variant="system" id="upcoming-game">
              Ближайшая игра
            </Text>
            <Heading>{game.title}</Heading>
            <Text variant="lead">
              <strong>
                <time dateTime={game.date.iso}>{game.date.label}</time>
              </strong>
              {` · ${game.venue}`}
            </Text>
            <Text>{game.description}</Text>
            {game.tagIds && game.tagIds.length > 0 && (
              <GameTagList tagIds={game.tagIds} compact />
            )}
            {game.focus && <GameFocusDisplay focus={game.focus} />}
            {game.price !== undefined && (
              <Text>{game.price === 0 ? "Бесплатно" : rubles(game.price)}</Text>
            )}
            <div className={layout.actions}>
              <ButtonLink href={game.participationHref} size="lg">
                {game.actionLabel ?? "Участвовать"}
              </ButtonLink>
            </div>
          </div>
        </Grid>
      </Card>
    </section>
  );
}
