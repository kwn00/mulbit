import { Toast } from "@base-ui/react/toast";
import type { ReactNode } from "react";
import { warnOnce } from "../../utils/warn.ts";

export interface SnackbarOptions {
  /** What happened, in one short sentence. */
  title: ReactNode;
  /** A second line, for what the first cannot say. */
  description?: ReactNode;
  /** The one thing that can be done about it, such as undoing it. Pressing it closes the snackbar. */
  action?: { label: ReactNode; onClick: () => void } | undefined;
  /**
   * How long it stays, in ms. `Infinity` keeps it until it is dismissed, with a button for that.
   * Time does not pass while the pointer or the focus is on it. @default 4000, or 8000 with an action
   */
  duration?: number | undefined;
  /** Takes the place of the one with the same id, if that is still there. */
  id?: string | undefined;
  /** In place of the icon of its kind. */
  icon?: ReactNode;
  /** Called when it goes away, whatever the reason. */
  onClose?: (() => void) | undefined;
}

type Message = string | SnackbarOptions;
type MessageFor<Value> = Message | ((value: Value) => Message);

export interface SnackbarPromiseOptions<Value> {
  loading: Message;
  success: MessageFor<Value>;
  error: MessageFor<unknown>;
}

export type SnackbarTone = "neutral" | "success" | "error" | "info" | "loading";
export interface SnackbarData {
  icon: ReactNode;
}

export const manager = Toast.createToastManager<SnackbarData>();
type Toasted = Parameters<typeof manager.add>[0];

/** Called for before there was a region to show them in, by id. */
const waiting = new Map<string, Toasted>();
let regions = 0;
let count = 0;

/** Tells that a region is there. It gets what has been waiting for one. */
export function attachRegion(): () => void {
  if (++regions > 1) warnOnce("SnackbarRegion: there is more than one, so every message is shown more than once. Keep the one near the root of the app.");
  for (const toast of waiting.values()) manager.add(toast);
  waiting.clear();
  return () => void regions--;
}

function toToast(message: Message, tone: SnackbarTone, id: string): Toasted {
  const { title, description, action, duration, icon, onClose }: SnackbarOptions =
    typeof message === "string" ? { title: message } : message;
  const time = duration ?? (action ? 8000 : 4000);
  // Every key is there: a snackbar that takes the place of another must not keep anything of it.
  return {
    id,
    title,
    description,
    type: tone === "neutral" ? undefined : tone,
    // An error is read out at once, the others when the screen reader has finished its sentence.
    priority: tone === "error" ? "high" : "low",
    timeout: Number.isFinite(time) ? time : 0,
    actionProps: action && {
      children: action.label,
      onClick: () => {
        // First, or it would take away what the action says under the same id, such as "다시 올리는 중".
        manager.close(id);
        action.onClick();
      },
    },
    data: { icon },
    onClose,
  };
}

function show(message: Message, tone: SnackbarTone): string {
  const id = (typeof message === "object" && message.id) || `snackbar-${++count}`;
  if (typeof window === "undefined") return id;
  const toast = toToast(message, tone, id);
  if (regions) manager.add(toast);
  else {
    waiting.set(id, toast);
    setTimeout(() => {
      if (waiting.size) warnOnce("snackbar: nothing is shown until there is a `<SnackbarRegion />` near the root of the app.");
    }, 3000);
  }
  return id;
}

/** Changes one that is shown or waits. One that was dismissed in the meantime stays away. */
function change(id: string, message: Message, tone: SnackbarTone): void {
  const { id: _, ...toast } = toToast(message, tone, id);
  if (waiting.has(id)) waiting.set(id, { ...toast, id });
  else manager.update(id, toast);
}

/**
 * Tells what came of something, from anywhere, also outside of React: `snackbar("저장했어요")`.
 * Returns an id for `snackbar.dismiss(id)`. It is shown by the `<SnackbarRegion />`.
 */
export const snackbar = /* @__PURE__ */ Object.assign((message: string | SnackbarOptions): string => show(message, "neutral"), {
  success: (message: string | SnackbarOptions): string => show(message, "success"),
  /** Read out at once by screen readers. */
  error: (message: string | SnackbarOptions): string => show(message, "error"),
  info: (message: string | SnackbarOptions): string => show(message, "info"),
  /**
   * One snackbar from the beginning to the end of something that takes time.
   * Returns the promise itself, so `await` and `catch` work as they did.
   */
  promise<Value>(promise: Promise<Value>, options: SnackbarPromiseOptions<Value>): Promise<Value> {
    const id = show(options.loading, "loading");
    const settle = <Result>(message: MessageFor<Result>, tone: SnackbarTone) => (result: Result) =>
      change(id, typeof message === "function" ? message(result) : message, tone);
    promise.then(settle(options.success, "success"), settle(options.error, "error"));
    return promise;
  },
  /** Closes the one with this id, or all of them. */
  dismiss(id?: string): void {
    for (const [each, { onClose }] of [...waiting]) {
      if (id !== undefined && id !== each) continue;
      waiting.delete(each);
      onClose?.();
    }
    manager.close(id);
  },
});
