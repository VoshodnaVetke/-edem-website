import type { Metadata } from "next";
import deployment from "../config/deployment.json";
import { HomePage } from "./HomePage";

const title = "Живые ролевые игры в Москве — мастерская группа «Эдем»";
const description =
  "Станьте героем собственной истории. Живые ролевые игры в Москве, авторская вселенная Эдема и индивидуальные игры на заказ для дней рождения, корпоративов и частных мероприятий.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    locale: "ru_RU",
    siteName: "Мастерская группа «Эдем»",
    url: `https://voshodnavetke.github.io${deployment.basePath}/`,
    images: [
      {
        url: `https://voshodnavetke.github.io${deployment.basePath}/images/games/parad-tehnologiy/0055.webp`,
        width: 1440,
        height: 960,
        alt: "Участники игры «Парад технологий»",
      },
    ],
  },
};

export default function Page() {
  return <HomePage />;
}
