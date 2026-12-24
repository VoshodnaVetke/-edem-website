import type { GameFocus, GameTagId } from "@edem/ui";

export interface UpcomingGame {
  title: string;
  date: { iso: string; label: string };
  venue: string;
  description: string;
  coverPath: `/${string}`;
  participationHref: string;
  /** ISO date in Moscow or timestamp with a time zone. */
  registrationCloses?: string;
  /** Only publicly confirmed values from the shared registry. */
  tagIds?: readonly GameTagId[];
  focus?: GameFocus;
  price?: number;
  actionLabel?: string;
}

export const upcomingGame: UpcomingGame | null = null;
