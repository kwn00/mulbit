"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { createContext, type CSSProperties, forwardRef, type ReactElement, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { field } from "../../generated/recipes/field.ts";
import { visuallyHidden } from "../../generated/recipes/visually-hidden.ts";
import { useLabels } from "../../labels.tsx";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { useDisabled } from "../../utils/use-disabled.ts";
import { warnOnce } from "../../utils/warn.ts";

/** What every input of this system can be given: its name, what is said about it, and its state. */
export interface FieldProps {
  /** The name of the input. */
  label?: ReactNode;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean | undefined;
  /** Small text beside the label, such as "선택". */
  indicator?: ReactNode;
  /** What helps to fill it in. */
  description?: ReactNode;
  /** What is wrong and how to put it right. Shown while the field is `invalid`. */
  errorMessage?: ReactNode;
  /** @default whether there is an `errorMessage` */
  invalid?: boolean | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  /** The key it has in a form. */
  name?: string | undefined;
}

export interface FieldRootProps extends FieldProps {
  className?: string | undefined;
  style?: CSSProperties | undefined;
  children?: ReactNode;
  /** The input is several controls or no native one, which a `<label>` cannot be tied to. */
  group?: boolean | undefined;
  /** How many characters are written. Shown with `maxCount`. */
  count?: number | undefined;
  /** How many characters there is room for. With more than that the field is marked as wrong. */
  maxCount?: number | undefined;
  hidden?: boolean | undefined;
}

type Hidden = Pick<FieldRootProps, "hidden">;
/** The names of the props above, taken out of a component's own. What is hidden is so with its label and its box. */
export function splitFieldProps<P extends FieldProps & Hidden>(props: P): [FieldProps & Hidden, Omit<P, keyof (FieldProps & Hidden)>] {
  const { label, hideLabel, indicator, description, errorMessage, invalid, required, disabled, name, hidden, ...rest } = props;
  return [{ label, hideLabel, indicator, description, errorMessage, invalid, required, disabled, name, hidden }, rest];
}

/** Tells the developer about an input that a screen reader could not name. */
export function warnWithoutName(component: string, { label }: FieldProps, rest: object): void {
  // One with an `id` may have a `<label>` somewhere else.
  if (label || ["aria-label", "aria-labelledby", "id"].some((name) => (rest as Record<string, unknown>)[name])) return;
  warnOnce(`${component}: give it a \`label\`, or an \`aria-label\` where there is no room for one.`);
}

/** How long somebody has stopped writing before the count is read out again, in ms. */
const PAUSE = 1000;

/** How many characters are too many, as it is read out: at once when it begins, then only after a pause. */
function useSpokenExcess(over: number): number {
  const [said, setSaid] = useState(over);
  if (over > 0 !== said > 0) setSaid(over);
  useEffect(() => {
    if (over === said) return;
    const timer = setTimeout(() => setSaid(over), PAUSE);
    return () => clearTimeout(timer);
  }, [over, said]);
  return said;
}

/** What an input inside has to know of the field and Base UI does not tell it. There is none outside a field. */
const FieldScope = createContext<{ required: boolean | undefined; group: boolean | undefined } | undefined>(undefined);

/**
 * Around one of several controls in a `group` field that have names of their own. The label of the field and its id
 * then stay with the group. With `always` it does so in a field that is no group too. It draws nothing.
 */
export function FieldPart({ always = false, children }: { always?: boolean; children: ReactElement }) {
  const scope = useContext(FieldScope);
  if (!scope || !(scope.group || always)) return children;
  return <BaseField.Item render={(item) => <>{item.children}</>}>{children}</BaseField.Item>;
}

/**
 * Gives an input its name, description, error and state. The inputs of this system bring it along themselves
 * (`<TextField label="이름" />`), so this is for several of them under one name, or for one of your own.
 * It is tied to the inputs of this system and of Base UI, and to what is drawn with `FieldControl`.
 * Any other element inside has to be given its name with `aria-label`.
 */
export const Field = forwardRef<HTMLDivElement, FieldRootProps>(function Field(
  { label, hideLabel, indicator, description, errorMessage, invalid, required, disabled: own, name, className, style, children, group, count = 0, maxCount, hidden },
  ref,
) {
  const labels = useLabels();
  const classes = field();
  // Of a fieldset only its looks know. The browser turns off what is native in it, and all else asks for itself.
  const [disabled, within] = useDisabled(own);
  const looks = disabled && { "data-disabled": "" };
  const counts = maxCount !== undefined;
  const over = counts ? Math.max(0, count - maxCount) : 0;
  const wrong = invalid ?? (!!errorMessage || over > 0);
  const showError = wrong && !!errorMessage;
  const excess = useSpokenExcess(over);
  const scope = useMemo(() => ({ required, group }), [required, group]);
  return (
    <BaseField.Root {...looks} ref={useMergedRefs<HTMLDivElement>(ref, within)} className={cx(classes.root, className)} style={style} invalid={wrong} disabled={own} name={name} hidden={hidden}>
      {label && (
        <div className={cx(classes.header, hideLabel && visuallyHidden())}>
          <BaseField.Label {...looks} className={classes.label} {...(group ? { nativeLabel: false, render: <div /> } : {})}>
            {label}
            {required && (
              <span className={classes.required} aria-hidden title={labels.required}>
                *
              </span>
            )}
            {/* Not every group can have `aria-required`, so it is told in words. */}
            {required && group && (
              <>
                {" "}
                <span className={visuallyHidden()}>{labels.required}</span>
              </>
            )}
          </BaseField.Label>
          {indicator && (
            <BaseField.Description render={<span />} className={classes.indicator}>
              {indicator}
            </BaseField.Description>
          )}
        </div>
      )}
      <FieldScope.Provider value={scope}>{children}</FieldScope.Provider>
      <div className={classes.footer} data-empty={description || showError || counts ? undefined : ""}>
        {description && (
          // An error takes the place of the description on the screen, but both are read out.
          <BaseField.Description className={cx(classes.description, showError && visuallyHidden())}>
            {description}
          </BaseField.Description>
        )}
        <div aria-live="polite">
          {showError && (
            <BaseField.Error match className={classes.error}>
              {errorMessage}
            </BaseField.Error>
          )}
          {excess > 0 && <span className={visuallyHidden()}>{labels.overLimit(excess)}</span>}
        </div>
        {counts && (
          <>
            <BaseField.Description className={visuallyHidden()}>{labels.limit(maxCount)}</BaseField.Description>
            <span className={classes.count} data-invalid={over > 0 ? "" : undefined} aria-hidden>
              {count}/{maxCount}
            </span>
          </>
        )}
      </div>
    </BaseField.Root>
  );
});

export type FieldControlProps = BaseField.Control.Props;

/**
 * An `<input>` of your own for the `Field` around it, or another native control:
 * `<FieldControl render={<input type="time" />} />`. It takes its name, description and error from the field,
 * and is `required`, `disabled` and `invalid` when that is. The inputs of this system do so by themselves.
 */
export const FieldControl = forwardRef<HTMLElement, FieldControlProps>(function FieldControl(props, ref) {
  return <BaseField.Control required={useContext(FieldScope)?.required} {...props} ref={ref} />;
});
