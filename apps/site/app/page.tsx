import type { Metadata } from "next";
import deployment from "../config/deployment.json";
import { HomePage } from "./HomePage";

const title = "Эдем — живые сюжетные ролевые игры в Москве";
const description =
  "Мастерская „Эдем“ проводит открытые сюжетные ролевые игры в Москве и разрабатывает индивидуальные игры для компаний, дней рождения и корпоративов";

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
