import type { Metadata } from "next";
import type { ReactNode } from "react";
import deployment from "../../config/deployment.json";

const site = `https://voshodnavetke.github.io${deployment.basePath}`;
const url = `${site}/order/`;
const title = "Ролевые игры на заказ в Москве — Эдем";
const description =
  "Разрабатываем и проводим живые ролевые игры для дней рождения, компаний друзей и корпоративов. На сайте — форматы и калькулятор стоимости.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    type: "website",
    locale: "ru_RU",
    siteName: "Мастерская группа «Эдем»",
    images: [
      {
        url: `${site}/images/games/kazn-ognya-vechnogo.webp`,
        width: 1600,
        height: 1066,
        alt: "Обложка игры «Казнь Огня Вечного»",
      },
    ],
  },
};

export default function OrderLayout({ children }: { children: ReactNode }) {
  return children;
}
