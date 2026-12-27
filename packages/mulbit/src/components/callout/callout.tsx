"use client";

import { useRender } from "@base-ui/react/use-render";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { callout, type CalloutVariants } from "../../generated/recipes/callout.ts";
import { AlertCircleIcon, CheckCircleIcon, ChevronRightIcon, CloseIcon, InfoCircleIcon, WarningIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { cx } from "../../utils/class-name.ts";
import { warnOnce } from "../../utils/warn.ts";

export interface CalloutProps
  extends Omit<ComponentPropsWithoutRef<"div">, "title" | "children" | "onClick">,
    Omit<CalloutVariants, "pressable" | "withAction" | "dismissible"> {
  /**
   * What kind of news it is. The colour is not read out, so the text has to say it too.
   * @default "neutral"
   */
  tone?: CalloutVariants["tone"];
  /** What it is about, in a few words. */
  title?: ReactNode;
  /** One or two sentences. Links in it are for further reading. */
  description?: ReactNode;
  /** `null` leaves it out. @default one that goes with the tone */
  icon?: ReactNode;
  /** What can be done about it: `<ActionButton size="xsmall">`. Goes under the text where it is narrow. */
  action?: ReactNode;
  /** Adds a button that closes it. The callout goes when you stop rendering it. */
  onDismiss?: ((event: MouseEvent<HTMLButtonElement>) => void) | undefined;
  /** Makes the whole callout one button with a chevron. Not together with `action` and `onDismiss`. */
  onClick?: ((event: MouseEvent<HTMLElement>) => void) | undefined;
  /** Makes the whole callout this element, such as a link: `render={<a href="/notice" />}`. */
  render?: useRender.RenderProp | undefined;
  /**
   * For a callout that appears while the page is in use: a screen reader says it when it is done talking
   * (`polite`), or at once (`assertive`), which is for what stops people from going on.
   */
  live?: "polite" | "assertive" | undefined;
}

const ICONS: Record<NonNullable<CalloutVariants["tone"]>, typeof InfoCircleIcon> = {
  neutral: InfoCircleIcon,
  brand: InfoCircleIcon,
  informative: InfoCircleIcon,
  positive: CheckCircleIcon,
  warning: WarningIcon,
  critical: AlertCircleIcon,
};

/** How long a region has to be known to a screen reader before it reads what comes into it, in ms. */
const KNOWN = 100;
const never = () => () => {};

/**
 * Many screen readers say nothing of a polite region that comes together with its text. So the text is kept
 * from them for a moment, and then comes into a region that is there already. Everybody else sees it at once.
 */
function useLateText(polite: boolean): boolean {
  // What the server sent is no news.
  const appears = useSyncExternalStore(never, () => true, () => false);
  const [late, setLate] = useState(polite && appears);
  useEffect(() => {
    if (!late) return;
    const timer = setTimeout(() => setLate(false), KNOWN);
    return () => clearTimeout(timer);
  }, [late]);
  return late;
}

export const Callout = forwardRef<HTMLElement, CalloutProps>(function Callout(
  { title, description, icon, action, onDismiss, onClick, render, live, className, ...props },
  ref,
) {
  const labels = useLabels();
  const [variants, rest] = callout.split(props);
  const pressable = !!(onClick || render);
  if (pressable && (action || onDismiss || live)) {
    warnOnce("Callout: with `onClick` or `render` the whole callout is one action, so `action`, `onDismiss` and `live` are left out.");
  }
  const late = useLateText(live === "polite" && !pressable);
  const withAction = !pressable && !!action;
  const dismissible = !pressable && !!onDismiss;
  const classes = callout({ ...variants, pressable, withAction, dismissible });
  const ToneIcon = ICONS[variants.tone ?? callout.defaults.tone!];
  const shown = icon === undefined ? <ToneIcon /> : icon;
  return useRender({
    defaultTagName: pressable ? "button" : "div",
    render,
    ref,
    props: {
      role: live && !pressable ? (live === "assertive" ? "alert" : "status") : undefined,
      ...(pressable && !render ? { type: "button" } : {}),
      ...rest,
      onClick,
      className: cx(classes.root, className),
      children: (
        <>
          {shown && (
            <span className={classes.icon} aria-hidden>
              {shown}
            </span>
          )}
          <span className={classes.body}>
            <span className={classes.text} aria-hidden={late || undefined}>
              {title && <span className={classes.title}>{title}</span>}{" "}
              {description && <span className={classes.description}>{description}</span>}
            </span>
            {withAction && <span className={classes.action}>{action}</span>}
          </span>
          {pressable && (
            <span className={classes.chevron} aria-hidden>
              <ChevronRightIcon />
            </span>
          )}
          {dismissible && (
            <button type="button" className={classes.close} aria-label={labels.close} onClick={onDismiss}>
              <CloseIcon width="16" height="16" />
            </button>
          )}
        </>
      ),
    },
  });
});
