import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UpcomingGameCard } from "../../apps/site/components/layout/UpcomingGameCard";
import type { UpcomingGame } from "../../apps/site/config/upcoming-game";

const announcement: UpcomingGame = {
  title: "Тестовый анонс",
  date: { iso: "2027-01-01", label: "1 января" },
  venue: "Площадка",
  description: "Описание",
  coverPath: "/cover.webp",
  participationHref: "#test",
};

describe("upcoming game metadata", () => {
  it("uses the same tags and focus as past game cards for confirmed data", () => {
    render(
      <UpcomingGameCard
        game={{
          ...announcement,
          tagIds: ["chamber", "16-plus", "registration-open"],
          focus: { social: 5, combat: 1, systems: 4 },
        }}
      />,
    );
    const tags = screen.getByRole("list", { name: "Теги игры" });
    expect(within(tags).getAllByRole("listitem")).toHaveLength(3);
    expect(within(tags).getByText("16+")).toBeInTheDocument();
    expect(
      tags.querySelector('[data-tag-id="registration-open"]'),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("img", { name: /из 5/ })).toHaveLength(3);
  });
  it("does not invent tags or focus for an incomplete announcement", () => {
    render(<UpcomingGameCard game={announcement} />);
    expect(
      screen.queryByRole("list", { name: "Теги игры" }),
    ).not.toBeInTheDocument();
    expect(screen.queryAllByRole("img", { name: /из 5/ })).toHaveLength(0);
  });
});
