import { type ReactNode, useEffect, useRef, useState } from "react";
import { GlassGroup, GlassGroupItem, snackbar } from "@mulbit/react";
import { PenGlyph, PhotoGlyph, PinGlyph, PlusGlyph } from "../glyphs.tsx";

const DROPS: Array<[name: string, icon: ReactNode]> = [
  ["글", <PenGlyph />],
  ["사진", <PhotoGlyph />],
  ["장소", <PinGlyph />],
];

/** A button from which its actions drop out, and into which they go back. It does so once by itself. */
export function Drops() {
  const [open, setOpen] = useState(false);
  const source = useRef<HTMLButtonElement>(null);
  const touched = useRef(false);
  useEffect(() => {
    const node = source.current!;
    let wait: ReturnType<typeof setTimeout> | undefined;
    const sight = new IntersectionObserver(
      ([record]) => {
        clearTimeout(wait);
        if (!record!.isIntersecting) return;
        wait = setTimeout(() => {
          sight.disconnect();
          if (!touched.current) setOpen(true);
        }, 900);
      },
      { threshold: 1 },
    );
    sight.observe(node);
    return () => {
      clearTimeout(wait);
      sight.disconnect();
    };
  }, []);
  const turn = (next: boolean) => {
    touched.current = true;
    setOpen(next);
  };
  return (
    <GlassGroup
      className="drops"
      role="group"
      aria-label="새로 만들기"
      spacing={14}
      elevation="bar"
      onKeyDown={(event) => event.key === "Escape" && open && turn(false)}
    >
      <GlassGroupItem render={<button ref={source} type="button" aria-expanded={open} onClick={() => turn(!open)} />} aria-label={open ? "닫기" : "새로 만들기"} className="drops-source">
        <span data-open={open || undefined}>
          <PlusGlyph />
        </span>
      </GlassGroupItem>
      {open &&
        DROPS.map(([name, icon]) => (
          <GlassGroupItem
            key={name}
            className="drops-drop"
            aria-label={name}
            render={
              <button
                type="button"
                onClick={() => {
                  turn(false);
                  source.current?.focus();
                  snackbar(`${name} 칸을 만들었어요`);
                }}
              />
            }
          >
            {icon}
          </GlassGroupItem>
        ))}
    </GlassGroup>
  );
}
