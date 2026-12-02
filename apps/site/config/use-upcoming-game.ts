"use client";

import { useEffect, useState } from "react";
import { moscowDate } from "../app/order/order-pricing";
import { upcomingGame } from "./upcoming-game";

export function useUpcomingGame() {
  const [game, setGame] = useState(upcomingGame);

  useEffect(() => {
    if (!upcomingGame) return;
    const announcement = upcomingGame;
    const check = () => {
      const now = new Date();
      const today = moscowDate(now);
      const isOpen = (cutoff: string) =>
        cutoff.length === 10
          ? today <= cutoff
          : now.getTime() < Date.parse(cutoff);
      const current =
        isOpen(announcement.date.iso) &&
        (!announcement.registrationCloses ||
          isOpen(announcement.registrationCloses));
      setGame(current ? announcement : null);
    };
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return game;
}
