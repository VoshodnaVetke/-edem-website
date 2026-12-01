import { discounts, extras, tiers } from "./order-data";

export type Tier = (typeof tiers)[number];
export type ExtraId = (typeof extras)[number]["id"];

export const discountLimit = 20;
export const rushPercent = 5;

const money = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

export function rubles(amount: number | bigint) {
  return money.format(amount);
}

export function moscowDate(date = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Moscow" }).format(
    date,
  );
}

function addCalendarMonths(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const last = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  );
  target.setUTCDate(Math.min(day, last.getUTCDate()));
  return target.toISOString().slice(0, 10);
}

export function getTiming(today: string, eventDate: string) {
  if (!eventDate || eventDate < today) return "unknown";
  if (eventDate >= addCalendarMonths(today, 2)) return "early";
  if (eventDate < addCalendarMonths(today, 1)) return "rush";
  return "standard";
}

export function parseParticipants(value: string) {
  if (/^\d+(?:\.0+)?$/.test(value)) {
    const participants = BigInt(value.split(".")[0]);
    return participants > 0n ? participants : null;
  }
  const participants = Number(value);
  return Number.isSafeInteger(participants) && participants > 0
    ? BigInt(participants)
    : null;
}

export function getDiscounts(options: {
  birthday: boolean;
  early: boolean;
  returning: boolean;
  promo: string;
}) {
  const eligible = {
    birthday: options.birthday,
    early: options.early,
    returning: options.returning,
    referral: Boolean(options.promo.trim()) && !options.returning,
  };

  return discounts
    .filter(({ id }) => eligible[id])
    .map((discount) => ({
      ...discount,
      pending: discount.id === "returning" || discount.id === "referral",
    }));
}

function percentage(amount: bigint, percent: number) {
  return (amount * BigInt(percent) + 50n) / 100n;
}

export function estimate(
  tier: Tier,
  participants: bigint,
  discountPercent: number,
  rush: boolean,
) {
  const participantsCost = BigInt(tier.perPerson) * participants;
  const base = BigInt(tier.base) + participantsCost;
  const savings = percentage(base, Math.min(discountLimit, discountPercent));
  const surcharge = rush ? percentage(base, rushPercent) : 0n;
  const total = base - savings + surcharge;

  return {
    participantsCost,
    base,
    savings,
    surcharge,
    total,
    perPerson: (total + participants / 2n) / participants,
  };
}

export function isIncluded(tier: Tier, extra: ExtraId) {
  return (
    (extra === "photo" && (tier.id === "premium" || tier.id === "vip")) ||
    (extra === "video" && tier.id === "vip")
  );
}
