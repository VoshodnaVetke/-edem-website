interface GameReview {
  id: string;
  quote: string;
  author?: string;
  gameSlug?: string;
}

/** Only actual participant reviews approved for public use. */
export const gameReviews: readonly GameReview[] = [];
