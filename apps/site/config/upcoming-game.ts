export interface UpcomingGame {
  title: string;
  date: { iso: string; label: string };
  venue: string;
  description: string;
  coverPath: `/${string}`;
  participationHref: string;
  /** ISO date in Moscow or timestamp with a time zone. */
  registrationCloses?: string;
  price?: number;
  actionLabel?: string;
}

export const upcomingGame: UpcomingGame | null = null;
