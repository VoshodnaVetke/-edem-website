import { GameTagBadge, getGameTag, type GameTagId } from "@edem/ui";
import styles from "./games.module.css";

// Show the format, one distinguishing subject, and the age restriction.
export function GamePreviewTags({ tagIds }: { tagIds: readonly GameTagId[] }) {
  const tags = tagIds.map(getGameTag);
  const subject =
    tags.find(({ category }) => category === "theme") ??
    tags.find(({ category }) => category === "location") ??
    tags.find(({ category }) => category === "experience");
  const ids = [
    tags.find(({ category }) => category === "format")?.id,
    subject?.id,
    tags.find(({ category }) => category === "age")?.id,
  ].filter((id) => id !== undefined);

  return ids.length > 0 ? <GameTagList tagIds={ids} compact /> : null;
}

export function GameTagList({
  tagIds,
  compact = false,
}: {
  tagIds: readonly GameTagId[];
  compact?: boolean;
}) {
  return (
    <ul className={styles.gameTags} aria-label="Теги игры">
      {tagIds.map((id) => (
        <li key={id}>
          <GameTagBadge tag={id} compact={compact} />
        </li>
      ))}
    </ul>
  );
}
