"use client";

import { useId, useState, type FormEvent } from "react";
import { Button, ButtonLink, Frame, Heading, Text, TextField } from "@edem/ui";
import { PageShell } from "../../components/layout/PageShell";
import deployment from "../../config/deployment.json";
import layout from "../../styles/page-layout.module.css";
import styles from "./collaboration.module.css";

type Channel = "telegram" | "vk";

const destinations: Record<Channel, string> = {
  telegram: "https://t.me/VoshodnaVetke",
  vk: "https://vk.ru/alyapyatnitskaya",
};

export default function CollaborationPage() {
  const photoClipId = useId();
  const [channel, setChannel] = useState<Channel>("telegram");
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  function prepareMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const interests = data.getAll("interest").join(", ");
    const message = [
      "Здравствуйте! Хочу познакомиться с мастерской группой «Эдем».",
      `Имя или МГ: ${data.get("name")}`,
      `Ответить в ${channel === "telegram" ? "Telegram" : "ВК"}: ${data.get("contact")}`,
      interests && `Интересует: ${interests}`,
      data.get("link") && `Ссылка: ${data.get("link")}`,
      data.get("comment") && `О нас и идее: ${data.get("comment")}`,
    ]
      .filter(Boolean)
      .join("\n");
    setDraft(message);
    setCopied(false);
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <PageShell
      title="Сотрудничество"
      intro={
        <div
          className={styles.hero}
          data-framed-copy
          style={{ clipPath: `url("#${photoClipId}")` }}
        >
          <div className={styles.photoMask}>
            <Frame variant="asym" mediaClipId={photoClipId} />
          </div>
          <figure className={styles.photo}>
            <img
              src={`${deployment.basePath}/images/games/kazino-mefisa/0019.webp`}
              alt="Участники «Казино Мефиса» в игровых костюмах"
              width={1440}
              height={960}
            />
            <figcaption className={styles.photoCredit}>
              «Казино Мефиса». Игра мастерской группы «Эдем»
            </figcaption>
          </figure>
          <div className={styles.heroCopy}>
            <Heading level={2}>
              Расскажем о вашей команде и её играх на нашем сайте
            </Heading>
            <Text>
              <strong>Размещение для партнёров бесплатное</strong>, в том числе
              для игр, которые вы проводите самостоятельно.
            </Text>
            <ButtonLink
              href="#proposal"
              size="lg"
              className={styles.heroButton}
            >
              Познакомиться
            </ButtonLink>
          </div>
        </div>
      }
    >
      <section aria-labelledby="opportunities">
        <Heading level={2} id="opportunities" className={layout.sectionHeading}>
          Что даёт партнёрство с «Эдемом»
        </Heading>
        <div className={styles.benefits} data-framed-copy>
          <div className={styles.benefit}>
            <Heading level={3}>Своя страница мастерской группы</Heading>
            <Text>
              На <strong>сайте «Эдема»</strong> у вашей команды будет отдельная
              страница с описанием, контактами и играми. Игроки смогут узнать,
              что вы проводите, и связаться с вами. Ссылкой на страницу можно
              делиться со своей аудиторией.
            </Text>
          </div>
          <div className={styles.benefit}>
            <Heading level={3}>
              <strong>Бесплатное продвижение</strong> ваших игр
            </Heading>
            <Text>
              Размещаем анонсы игр партнёров <strong>на сайте «Эдема»</strong> и
              бесплатно рассказываем о них <strong>в наших соцсетях</strong>.
              Это касается и игр, которые ваша мастерская группа проводит
              самостоятельно.
            </Text>
          </div>
          <div className={styles.benefit}>
            <Heading level={3}>Совместные игры</Heading>
            <div className={styles.benefitCopy}>
              <Text>
                Придумываем и проводим игры вместе, делимся опытом и знакомим
                игроков наших команд.
              </Text>
              <Text>
                От «Эдема» — опыт создания кабинетных игр,{" "}
                <strong>помощь в написании сценария и персонажей</strong>,
                участие опытных мастеров в подготовке. От вашей команды — свои
                форматы, идеи и подходы. Вместе решаем, во что хотим сыграть и
                какие задачи возьмёт на себя каждая команда.
              </Text>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="together" className={layout.stack}>
        <Heading level={2} id="together">
          Что можем объединить
        </Heading>
        <Text>
          Мы создаём кабинетные ролевые игры и открыты к командам с другими
          форматами: полигонными играми, ролевыми балами и настольными
          приключениями. Вы знаете своих игроков и свой формат, мы привносим
          свой опыт и площадку для анонсов. Начать можно с размещения игры или
          разговора о совместном проекте.
        </Text>
      </section>

      <section aria-labelledby="steps" className={layout.stack}>
        <Heading level={2} id="steps">
          Как начнём
        </Heading>
        <ol className={layout.steps}>
          <li>Вы расскажете о команде и о том, что вам интересно.</li>
          <li>Мы обсудим размещение или идею общей игры.</li>
          <li>Согласуем материалы и следующий шаг.</li>
        </ol>
      </section>

      <section
        aria-labelledby="proposal"
        id="proposal"
        className={layout.stack}
      >
        <Heading level={2} id="proposal">
          Познакомимся?
        </Heading>
        <Text>Пары строк достаточно для начала разговора.</Text>
        <form
          className={styles.form}
          onSubmit={prepareMessage}
          onChange={() => setDraft("")}
        >
          <TextField
            label="Ваше имя или название МГ"
            name="name"
            required
            maxLength={120}
          />
          <fieldset className={styles.channels}>
            <legend>Где вам ответить?</legend>
            <label>
              <input
                type="radio"
                name="channel"
                value="telegram"
                checked={channel === "telegram"}
                onChange={() => setChannel("telegram")}
              />{" "}
              Telegram
            </label>
            <label>
              <input
                type="radio"
                name="channel"
                value="vk"
                checked={channel === "vk"}
                onChange={() => setChannel("vk")}
              />{" "}
              ВК
            </label>
          </fieldset>
          <TextField
            label={channel === "telegram" ? "Ваш Telegram" : "Ваша страница ВК"}
            name="contact"
            required
            maxLength={200}
            placeholder={
              channel === "telegram"
                ? "@username или ссылка"
                : "Ссылка на профиль"
            }
          />
          <fieldset className={styles.interests}>
            <legend>Что вам интересно?</legend>
            <label>
              <input type="checkbox" name="interest" value="Познакомиться" />{" "}
              Познакомиться
            </label>
            <label>
              <input
                type="checkbox"
                name="interest"
                value="Разместить команду или игру"
              />{" "}
              Разместить команду или игру
            </label>
            <label>
              <input
                type="checkbox"
                name="interest"
                value="Сделать игру вместе"
              />{" "}
              Сделать игру вместе
            </label>
          </fieldset>
          <TextField
            label="Ссылка на команду или игру"
            name="link"
            type="url"
            placeholder="https://"
          />
          <label className={styles.comment}>
            Что ещё нам стоит знать?
            <textarea name="comment" rows={4} maxLength={1500} />
          </label>
          <Button type="submit">Подготовить сообщение</Button>
        </form>
        {draft && (
          <div className={styles.draft} role="status">
            <Text>
              Сообщение готово. Скопируйте его и отправьте нам в{" "}
              {channel === "telegram" ? "Telegram" : "ВК"}.
            </Text>
            <textarea
              aria-label="Подготовленное сообщение"
              value={draft}
              readOnly
              rows={8}
            />
            <div className={styles.draftActions}>
              <Button onClick={copyMessage}>
                {copied ? "Скопировано" : "Скопировать"}
              </Button>
              <ButtonLink
                href={destinations[channel]}
                target="_blank"
                rel="noopener noreferrer"
              >
                Открыть {channel === "telegram" ? "Telegram" : "ВК"}
              </ButtonLink>
            </div>
          </div>
        )}
      </section>
    </PageShell>
  );
}
