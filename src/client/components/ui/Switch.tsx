"use client";
// An on/off switch (Base UI Switch) for settings that apply at once, with no Save button.
// It is a real button with role="switch", so keyboards and screen readers get its state.
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import styles from "./Switch.module.css";

type Props = {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Short visible state words, e.g. ["Trusted", "Not trusted"]. Screen readers hear the switch state. */
  stateText: readonly [on: string, off: string];
};

export function Switch({ label, checked, onCheckedChange, disabled, stateText }: Props) {
  return (
    <span className={styles.wrapper}>
      <span className={styles.state} aria-hidden>
        {checked ? stateText[0] : stateText[1]}
      </span>
      <BaseSwitch.Root
        aria-label={label}
        className={styles.root}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onCheckedChange(next)}
      >
        <BaseSwitch.Thumb className={styles.thumb} />
      </BaseSwitch.Root>
    </span>
  );
}
