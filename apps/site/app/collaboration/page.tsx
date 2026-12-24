"use client";

import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import {
  Button,
  ButtonLink,
  Card,
  ControlBorder,
  Frame,
  Heading,
  Text,
  TextField,
} from "@edem/ui";
import { PageShell } from "../../components/layout/PageShell";
import deployment from "../../config/deployment.json";
import { socialLinks } from "../../config/social-links";
import layout from "../../styles/page-layout.module.css";
import requestForm from "../../styles/request-form.module.css";
import styles from "./collaboration.module.css";

type Channel = "telegram" | "vk";

const destinations: Record<Channel, string> = {
  telegram: "https://t.me/VoshodnaVetke",
  vk: "https://vk.ru/alyapyatnitskaya",
};

const gameImages = `${deployment.basePath}/images/games`;

export default function CollaborationPage() {
  const photoClipId = useId();
  const [channel, setChannel] = useState<Channel>("telegram");
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const proposalDialog = useRef<HTMLDialogElement>(null);
  const proposalOpener = useRef<HTMLButtonElement>(null);

  function showProposal(event: MouseEvent<HTMLButtonElement>) {
    const dialog = proposalDialog.current;
    if (!dialog || dialog.open) return;
    proposalOpener.current = event.currentTarget;
    dialog.showModal();
  }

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
          </figure>
          <div className={styles.heroCopy}>
            <Heading level={2}>
              Расскажем о вашей команде и её играх на нашем сайте
            </Heading>
            <Text variant="lead">
              <strong>Размещение для партнёров бесплатное</strong>, в том числе
              для игр, которые вы проводите самостоятельно.
            </Text>
            <Button
              size="lg"
              className={requestForm.primary}
              aria-haspopup="dialog"
              aria-controls="proposal-dialog"
              onClick={showProposal}
            >
              Познакомиться
            </Button>
          </div>
        </div>
      }
    >
      <section aria-labelledby="opportunities">
        <Heading level={2} id="opportunities" className={layout.sectionHeading}>
          Что даёт партнёрство с «Эдемом»
        </Heading>
        <div className={styles.benefits}>
          <Card
            frame="system"
            telemetry
            reveal={false}
            className={`${styles.benefit} ${layout.frameClearance}`}
          >
            <div className={styles.benefitLayout}>
              <Heading level={3}>Своя страница мастерской группы</Heading>
              <figure className={styles.benefitMedia}>
                <div className={styles.teamVisual}>
                  <img
                    src={`${gameImages}/kazino-mefisa/0001.webp`}
                    alt="Восход"
                    loading="lazy"
                  />
                  <img
                    src={`${gameImages}/kazino-mefisa/0141-thumb.webp`}
                    alt="Найт"
                    loading="lazy"
                  />
                  <img
                    src={`${gameImages}/kazn-ognya-vechnogo/0587-thumb.webp`}
                    alt="Лина"
                    loading="lazy"
                  />
                </div>
              </figure>
              <Text>
                На сайте «Эдема» у вашей команды будет{" "}
                <strong>отдельная страница</strong> с описанием, контактами и
                играми. Игроки смогут узнать, что вы проводите, и связаться с
                вами. Ссылкой на страницу можно делиться со своей аудиторией.
              </Text>
            </div>
          </Card>
          <Card
            frame="double"
            telemetry
            reveal={false}
            className={`${styles.benefit} ${layout.frameClearance}`}
          >
            <div className={styles.benefitLayout}>
              <Heading level={3}>
                <strong className="edem-type-accent">
                  Бесплатное продвижение
                </strong>{" "}
                ваших игр
              </Heading>
              <figure className={styles.benefitMedia}>
                <img
                  src={`${gameImages}/kazn-ognya-vechnogo.webp`}
                  alt="Герои игры позируют на фоне красных и синих огней"
                  loading="lazy"
                />
                <figcaption>Обложка игры «Казнь Огня Вечного»</figcaption>
              </figure>
              <div className={styles.benefitCopy}>
                <Text>
                  Размещаем анонсы игр партнёров{" "}
                  <strong>на сайте «Эдема»</strong> и бесплатно рассказываем о
                  них <strong>в наших соцсетях</strong>. Это касается и игр,
                  которые ваша мастерская группа проводит самостоятельно.
                </Text>
                <nav aria-label="Соцсети «Эдема»" className={layout.actions}>
                  <ButtonLink href={socialLinks.telegram} size="sm">
                    Telegram
                  </ButtonLink>
                  <ButtonLink href={socialLinks.vk} size="sm">
                    ВК
                  </ButtonLink>
                </nav>
              </div>
            </div>
          </Card>
          <Card
            frame="asym"
            telemetry
            reveal={false}
            className={`${styles.benefit} ${layout.frameClearance}`}
          >
            <div className={styles.benefitLayout}>
              <Heading level={3}>Совместные игры</Heading>
              <figure className={styles.benefitMedia}>
                <img
                  src={`${gameImages}/parad-tehnologiy/0007.webp`}
                  alt="Участники ролевой игры собрались у стола"
                  loading="lazy"
                />
                <figcaption>Кадр с игры «Парад технологий»</figcaption>
              </figure>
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
          </Card>
        </div>
      </section>

      <section aria-labelledby="terms" className={layout.stack}>
        <Heading level={2} id="terms">
          Условия сотрудничества
        </Heading>
        <Card
          frame="system"
          telemetry
          reveal={false}
          className={`${styles.benefit} ${layout.frameClearance}`}
        >
          <div className={styles.benefitCopy}>
            <Text>Мы рассчитываем на взаимную поддержку.</Text>
            <ul className={styles.termsList}>
              <li>
                <strong className="edem-type-accent">
                  Делиться анонсами «Эдема»
                </strong>{" "}
                в своих соцсетях.
              </li>
              <li>
                Быть открытыми к тому, чтобы{" "}
                <strong className="edem-type-accent">
                  обмениваться опытом
                </strong>
                , вместе организовывать и проводить игры.
              </li>
            </ul>
            <Text>
              Для каждой совместной игры заранее договариваемся, какие задачи
              берёт на себя каждая команда.
            </Text>
          </div>
        </Card>
      </section>

      <section
        aria-labelledby="proposal-title"
        id="proposal"
        className={styles.proposal}
      >
        <Heading level={2} id="proposal-title">
          Хотите сотрудничать?
        </Heading>
        <Text>Оставьте заявку, и мы напишем вам в Telegram или ВК.</Text>
        <Button
          size="lg"
          className={requestForm.primary}
          aria-haspopup="dialog"
          aria-controls="proposal-dialog"
          onClick={showProposal}
        >
          Оставить заявку
        </Button>
      </section>

      <dialog
        id="proposal-dialog"
        ref={proposalDialog}
        className={`edem-dialog ${requestForm.dialog}`}
        aria-labelledby="proposal-dialog-title"
        aria-describedby="proposal-dialog-intro"
        onClose={() => proposalOpener.current?.focus({ preventScroll: true })}
      >
        <ControlBorder />
        <div className={`edem-dialog__body ${requestForm.body}`}>
          <div className={styles.formHeader}>
            <div className={requestForm.header}>
              <Heading level={2} id="proposal-dialog-title">
                Заявка на сотрудничество
              </Heading>
              <Button size="sm" onClick={() => proposalDialog.current?.close()}>
                Закрыть
              </Button>
            </div>
            <Text id="proposal-dialog-intro">
              Заполните заявку и отправьте её в Telegram или ВК. Мы напишем вам
              по указанному контакту.
            </Text>
          </div>
          <form
            className={styles.form}
            onSubmit={prepareMessage}
            onChange={() => setDraft("")}
          >
            <TextField
              label="Ваше имя или название МГ"
              className={styles.formName}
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
                />
                <span>Telegram</span>
                <ControlBorder />
              </label>
              <label>
                <input
                  type="radio"
                  name="channel"
                  value="vk"
                  checked={channel === "vk"}
                  onChange={() => setChannel("vk")}
                />
                <span>ВК</span>
                <ControlBorder />
              </label>
            </fieldset>
            <TextField
              label={
                channel === "telegram" ? "Ваш Telegram" : "Ваша страница ВК"
              }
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
                <input type="checkbox" name="interest" value="Познакомиться" />
                <span>Познакомиться</span>
                <ControlBorder />
              </label>
              <label>
                <input
                  type="checkbox"
                  name="interest"
                  value="Разместить команду или игру"
                />
                <span>Разместить команду или игру</span>
                <ControlBorder />
              </label>
              <label>
                <input
                  type="checkbox"
                  name="interest"
                  value="Сделать игру вместе"
                />
                <span>Сделать игру вместе</span>
                <ControlBorder />
              </label>
            </fieldset>
            <TextField
              label="Ссылка на команду или игру"
              name="link"
              type="url"
              placeholder="https://"
            />
            <label className={requestForm.field}>
              Что ещё нам стоит знать?
              <span className={requestForm.control}>
                <textarea name="comment" rows={4} maxLength={1500} />
                <ControlBorder />
              </span>
            </label>
            <Button
              type="submit"
              size="lg"
              className={`${styles.formSubmit} ${requestForm.primary}`}
            >
              Отправить
            </Button>
          </form>
          {draft && (
            <div className={styles.draft} role="status">
              <Text>
                Сообщение готово. Скопируйте его и отправьте нам в{" "}
                {channel === "telegram" ? "Telegram" : "ВК"}.
              </Text>
              <div className={requestForm.control}>
                <textarea
                  aria-label="Подготовленное сообщение"
                  value={draft}
                  readOnly
                  rows={8}
                />
                <ControlBorder />
              </div>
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
        </div>
      </dialog>
    </PageShell>
  );
}
