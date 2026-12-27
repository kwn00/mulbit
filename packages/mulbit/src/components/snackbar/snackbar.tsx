"use client";

import { Toast } from "@base-ui/react/toast";
import { type CSSProperties, forwardRef, type ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { snackbar as recipe, type SnackbarVariants } from "../../generated/recipes/snackbar.ts";
import { visuallyHidden } from "../../generated/recipes/visually-hidden.ts";
import { useGlass } from "../../glass/use-glass.ts";
import { AlertCircleIcon, CheckCircleIcon, CloseIcon, InfoCircleIcon } from "../../icons.tsx";
import { useLabels } from "../../labels.tsx";
import { useScopedTheme } from "../../theme/theme-scope.tsx";
import { cx } from "../../utils/class-name.ts";
import { useMergedRefs } from "../../utils/refs.ts";
import { ProgressCircle } from "../progress-circle/progress-circle.tsx";
import { attachRegion, manager, type SnackbarData, type SnackbarTone } from "./manager.ts";

const ICONS: Partial<Record<SnackbarTone, ReactNode>> = {
  success: <CheckCircleIcon />,
  error: <AlertCircleIcon />,
  info: <InfoCircleIcon />,
  loading: <ProgressCircle size="inherit" tone="inherit" aria-hidden role={undefined} aria-label={undefined} />,
};

type Placement = NonNullable<SnackbarVariants["placement"]>;
/** Out over the nearest edge, or to either side. */
const SWIPES = { bottom: ["down", "left", "right"], top: ["up", "left", "right"] } as const;

function Snackbar({ toast, front, placement }: { toast: Toast.Root.ToastObject<SnackbarData>; front: boolean; placement: Placement }) {
  const labels = useLabels();
  const tone = (toast.type ?? "neutral") as SnackbarTone;
  const classes = recipe({ placement, tone });
  const pane = useGlass({ material: "regular", elevation: "bar" });
  const icon = toast.data?.icon ?? ICONS[tone];
  const stays = toast.timeout === 0 && tone !== "loading";
  const close = () => manager.close(toast.id);
  return (
    <Toast.Root
      toast={toast}
      ref={pane.ref}
      className={cx(pane.className, classes.root)}
      swipeDirection={[...SWIPES[placement]]}
      data-front={front ? "" : undefined}
      // Base UI reads errors out through a copy and hides this one from screen readers, with its button.
      // Here it stays to be found, and is only kept from being announced a second time.
      {...(toast.priority === "high" ? { "aria-hidden": undefined, "aria-live": "off" as const } : {})}
    >
      <div className={classes.clip}>
        <Toast.Content className={classes.content} data-icon={icon ? "" : undefined}>
          <div className={classes.message}>
            {icon && (
              <span className={classes.icon} aria-hidden>
                {icon}
              </span>
            )}
            <div className={classes.text}>
              <Toast.Title className={classes.title} render={<p />} />
              <Toast.Description className={classes.description} />
            </div>
          </div>
          <Toast.Action className={classes.action} />
          {/* Swiping and Escape are no way out for a screen reader on a phone, so there always is a button. */}
          <button
            type="button"
            className={stays ? classes.close : visuallyHidden()}
            aria-label={labels.close}
            tabIndex={stays ? undefined : -1}
            onClick={close}
          >
            <CloseIcon width="18" height="18" />
          </button>
        </Toast.Content>
      </div>
    </Toast.Root>
  );
}

const useIsoLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;
const part = (slot: string) => `.${recipe.className}__${slot}`;

/**
 * Writes down how wide each snackbar would like to be, and the size of the one in front. CSS needs them
 * in px, to go from one size to the other. `order` changes with what is in the region.
 */
function useSizes(region: { readonly current: HTMLElement | null }, order: string) {
  useIsoLayoutEffect(() => {
    const node = region.current;
    if (!node) return;
    const measure = () => {
      for (const root of node.querySelectorAll<HTMLElement>(part("root"))) {
        const content = root.querySelector<HTMLElement>(part("content"));
        if (!content?.offsetWidth) continue;
        root.style.setProperty("--mulbit-snackbar-width", `${content.offsetWidth}px`);
        if (!root.hasAttribute("data-front")) continue;
        node.style.setProperty("--mulbit-snackbar-front-width", `${content.offsetWidth}px`);
        node.style.setProperty("--mulbit-snackbar-front-height", `${content.offsetHeight}px`);
      }
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    let frame = 0;
    // A frame later: what changes here has observers of its own, which must not find it in the same one.
    const sizes = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    for (const content of node.querySelectorAll(part("content"))) sizes.observe(content);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
    };
  }, [region, order]);
}

export interface SnackbarRegionProps
  extends Omit<Toast.Viewport.Props, "children" | "render" | "className" | "style">,
    Pick<SnackbarVariants, "placement"> {
  /** How many can be seen at once. The oldest ones give way. @default 3 */
  max?: number | undefined;
  /**
   * How much further from the edge, in px or as a CSS length: the height of a bar of your own that is there.
   * At the bottom it is over a fixed `BottomNavigation` without it. @default 0
   */
  offset?: number | string | undefined;
  /** Where the region is put. @default document.body */
  container?: Toast.Portal.Props["container"];
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

const Stack = forwardRef<HTMLDivElement, Omit<SnackbarRegionProps, "max" | "container">>(function Stack(
  { placement = recipe.defaults.placement!, offset, className, style, ...props },
  ref,
) {
  const labels = useLabels();
  const { toasts } = Toast.useToastManager<SnackbarData>();
  const region = useRef<HTMLDivElement>(null);
  const front = toasts.find((toast) => toast.transitionStatus !== "ending") ?? toasts[0];
  useSizes(region, [front?.id, ...toasts.map((toast) => toast.id)].join());
  const away = typeof offset === "number" ? `${offset}px` : offset;
  return (
    <Toast.Viewport
      aria-label={labels.notifications}
      {...props}
      ref={useMergedRefs(region, ref)}
      className={cx(recipe({ placement }).region, className)}
      style={{ ...(away && { "--mulbit-snackbar-offset": away }), ...style } as CSSProperties}
    >
      {toasts.map((toast) => (
        <Snackbar key={toast.id} toast={toast} front={toast === front} placement={placement} />
      ))}
    </Toast.Viewport>
  );
});

/**
 * Shows what `snackbar()` is told, over everything else. Put one near the root of the app. F6 moves the
 * focus to it and back.
 */
export const SnackbarRegion = forwardRef<HTMLDivElement, SnackbarRegionProps>(function SnackbarRegion(
  { max = 3, container, ...props },
  ref,
) {
  // Runs after the provider inside has begun to listen, as effects of children come first.
  useEffect(attachRegion, []);
  return (
    <Toast.Provider toastManager={manager} limit={max}>
      <Toast.Portal container={container} {...useScopedTheme()}>
        <Stack {...props} ref={ref} />
      </Toast.Portal>
    </Toast.Provider>
  );
});
