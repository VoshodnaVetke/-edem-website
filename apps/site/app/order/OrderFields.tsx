import { ControlBorder, TextField, type GameFocus } from "@edem/ui";
import { useId, type ReactNode } from "react";
import deployment from "../../config/deployment.json";
import { extras, formats, occasions, tiers } from "./order-data";
import { isIncluded, type ExtraId, type Tier } from "./order-pricing";
import requestForm from "../../styles/request-form.module.css";
import styles from "./order.module.css";

export type OrderChoices = {
  occasion: string;
  tier: string;
  participants: string;
  date: string;
  format: string;
  setting: string;
  theme: string;
  returning: boolean;
  promo: string;
  extras: ExtraId[];
  focus: GameFocus | null;
};

export const emptyChoices: OrderChoices = {
  occasion: "",
  tier: "",
  participants: "",
  date: "",
  format: "",
  setting: "",
  theme: "",
  returning: false,
  promo: "",
  extras: [],
  focus: null,
};

type UpdateChoice = <Key extends keyof OrderChoices>(
  key: Key,
  value: OrderChoices[Key],
) => void;

export function FormatIcon({
  format,
}: {
  format: (typeof formats)[number]["id"];
}) {
  const path = `${deployment.basePath}/images/about/${format}`;
  return (
    <picture aria-hidden="true">
      <source media="(prefers-reduced-motion: reduce)" srcSet={`${path}.png`} />
      <img
        src={`${path}.gif`}
        alt=""
        width={64}
        height={64}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

const axes = [
  ["social", "Социальное взаимодействие"],
  ["systems", "Игровые механики"],
  ["combat", "Боевое взаимодействие"],
] as const;
const initialFocus: GameFocus = { social: 4, systems: 3, combat: 3 };

function rebalance(focus: GameFocus, key: keyof GameFocus, value: number) {
  const next = { ...focus, [key]: value };
  let remaining = focus[key] - value;
  for (const [other] of axes) {
    if (other === key) continue;
    const change = Math.max(-next[other], Math.min(5 - next[other], remaining));
    next[other] += change;
    remaining -= change;
  }
  return next;
}

export function focusDescription(focus: GameFocus) {
  return axes.map(([key, label]) => `${label}: ${focus[key]}/5`).join(", ");
}

export function FocusEditor({
  focus,
  onChange,
}: {
  focus: GameFocus | null;
  onChange: (focus: GameFocus | null) => void;
}) {
  const hintId = useId();
  return (
    <fieldset className={styles.fieldset}>
      <legend>Игровой акцент</legend>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={focus !== null}
          onChange={(event) =>
            onChange(event.target.checked ? initialFocus : null)
          }
        />
        Указать предпочтительный баланс
      </label>
      {focus && (
        <div className={styles.focus}>
          <p id={hintId}>
            Всего 10 баллов. Двигайте ползунки, остальные значения подстроятся.
          </p>
          {axes.map(([key, label]) => (
            <label className={styles.range} key={key}>
              <span>{label}</span>
              <span className={styles.rangeValue} aria-hidden="true">
                {focus[key]}/5
              </span>
              <input
                type="range"
                min={0}
                max={5}
                step={1}
                value={focus[key]}
                aria-describedby={hintId}
                onChange={(event) =>
                  onChange(rebalance(focus, key, Number(event.target.value)))
                }
              />
            </label>
          ))}
        </div>
      )}
    </fieldset>
  );
}

type ChoiceProps = { choices: OrderChoices; update: UpdateChoice };

export function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className={requestForm.field}>
      <label htmlFor={id}>{label}</label>
      <div className={requestForm.control}>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {children}
        </select>
        <ControlBorder />
      </div>
    </div>
  );
}

export function EventFields({
  choices,
  update,
  calculator = false,
}: ChoiceProps & { calculator?: boolean }) {
  return (
    <div className={styles.fields}>
      <TextField
        label="Количество участников"
        type="number"
        min={1}
        step={1}
        value={choices.participants}
        onChange={(event) => update("participants", event.target.value)}
      />
      <SelectField
        label="Тариф"
        value={choices.tier || (calculator ? tiers[0].id : "")}
        onChange={(value) => update("tier", value)}
      >
        {!calculator && <option value="">Не выбран</option>}
        {tiers.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </SelectField>
    </div>
  );
}

export function TimingFields({
  choices,
  update,
  today,
}: ChoiceProps & { today: string }) {
  return (
    <div className={styles.fields}>
      <TextField
        label="Желаемая дата"
        type="date"
        min={today || undefined}
        value={choices.date}
        onChange={(event) => update("date", event.target.value)}
      />
      <SelectField
        label="Повод мероприятия"
        value={choices.occasion}
        onChange={(value) => update("occasion", value)}
      >
        <option value="">Не выбран</option>
        {occasions.map(({ id, title }) => (
          <option key={id} value={id}>
            {title}
          </option>
        ))}
      </SelectField>
    </div>
  );
}

export function CreativeFields({ choices, update }: ChoiceProps) {
  return (
    <div className={styles.fields}>
      <TextField
        label="Сеттинг"
        value={choices.setting}
        onChange={(event) => update("setting", event.target.value)}
      />
      <TextField
        label="Тематика"
        value={choices.theme}
        onChange={(event) => update("theme", event.target.value)}
      />
    </div>
  );
}

export function ExtraFields({
  choices,
  update,
  tier,
}: ChoiceProps & { tier?: Tier }) {
  return (
    <fieldset className={styles.fieldset}>
      <legend>Дополнительные услуги</legend>
      <div className={styles.checks}>
        {extras.map(({ id, label }) => {
          const included = tier ? isIncluded(tier, id) : false;
          return (
            <label key={id} className={styles.check}>
              <input
                checked={included || choices.extras.includes(id)}
                disabled={included}
                type="checkbox"
                onChange={(event) =>
                  update(
                    "extras",
                    event.target.checked
                      ? [...choices.extras, id]
                      : choices.extras.filter((item) => item !== id),
                  )
                }
              />
              <span>
                {label}
                {included && " · входит в тариф"}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
