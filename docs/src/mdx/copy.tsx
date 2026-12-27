import { useEffect, useState } from "react";
import { Check, Copy } from "../icons.tsx";

export function CopyButton({ text, label = "코드 복사" }: { text: () => string; label?: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(timer);
  }, [done]);
  return (
    <button
      type="button"
      className="copy"
      aria-label={done ? "복사했어요" : label}
      onClick={() => navigator.clipboard.writeText(text()).then(() => setDone(true), () => {})}
    >
      {done ? <Check width="16" height="16" /> : <Copy width="16" height="16" />}
    </button>
  );
}
