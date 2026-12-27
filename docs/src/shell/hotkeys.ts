import { useEffect } from "react";
import { useTheme } from "../settings.ts";
import { ui } from "./store.ts";

const typing = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

export function useHotkeys() {
  const { theme, setMode } = useTheme();
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        ui.open("search");
      } else if (event.key === "d" && !event.metaKey && !event.ctrlKey && !event.altKey && !typing(event.target)) {
        setMode(theme === "dark" ? "light" : "dark");
      }
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, [theme, setMode]);
}
