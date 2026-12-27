import { type PointerEvent, useEffect, useRef } from "react";
import { attachLens, useGlass } from "mulbit";

const KEYS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Where the drop is at first, as shares of the picture. */
const START: [number, number] = [0.62, 0.44];

/**
 * A drop that swims over the picture on its own until somebody takes hold of it. It bends the page that
 * is really behind it: there is no picture of the page in it.
 */
export function FloatingLens({ size = 220, start = START }: { size?: number; start?: [number, number] }) {
  const node = useRef<HTMLDivElement>(null);
  const pane = useGlass({ material: "clear", elevation: "floating", shape: "pill", refraction: false });
  const state = useRef({ x: 0, y: 0, held: false, taken: false, dx: 0, dy: 0 });

  useEffect(() => {
    const drop = node.current!;
    const area = drop.parentElement!;
    const detach = attachLens(drop, { bezel: size * 0.42, depth: size * 0.3, dispersion: 0.05 });
    const now = state.current;
    const place = () => {
      drop.style.transform = `translate(${now.x.toFixed(1)}px, ${now.y.toFixed(1)}px)`;
    };
    const home = () => {
      now.x = area.clientWidth * start[0] - size / 2;
      now.y = area.clientHeight * start[1] - size / 2;
    };
    home();
    place();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return detach;
    let frame = 0;
    let seen = true;
    const began = performance.now();
    const swim = (time: number) => {
      frame = 0;
      if (now.taken || !seen) return;
      const t = (time - began) / 1000;
      now.x = area.clientWidth * (start[0] + 0.17 * Math.sin(t * 0.31)) - size / 2;
      now.y = area.clientHeight * (start[1] + 0.13 * Math.sin(t * 0.47)) - size / 2;
      place();
      frame = requestAnimationFrame(swim);
    };
    const sight = new IntersectionObserver(([record]) => {
      seen = record!.isIntersecting;
      if (seen && !frame) frame = requestAnimationFrame(swim);
    });
    sight.observe(area);
    return () => {
      cancelAnimationFrame(frame);
      sight.disconnect();
      detach();
    };
  }, [size, start]);

  const move = (x: number, y: number) => {
    const now = state.current;
    const area = node.current!.parentElement!;
    now.taken = true;
    now.x = Math.min(area.clientWidth - size * 0.5, Math.max(-size * 0.5, x));
    now.y = Math.min(area.clientHeight - size * 0.5, Math.max(-size * 0.5, y));
    node.current!.style.transform = `translate(${now.x}px, ${now.y}px)`;
  };

  return (
    <div
      ref={node}
      className={`${pane.className} lens`}
      style={{ width: size, height: size }}
      role="img"
      aria-label="끌어서 옮길 수 있는 유리 렌즈. 화살표 키로도 움직입니다."
      tabIndex={0}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        const now = state.current;
        now.held = true;
        now.dx = event.clientX - now.x;
        now.dy = event.clientY - now.y;
      }}
      onPointerMove={(event) => state.current.held && move(event.clientX - state.current.dx, event.clientY - state.current.dy)}
      onPointerUp={() => void (state.current.held = false)}
      onPointerCancel={() => void (state.current.held = false)}
      onKeyDown={(event) => {
        const step = KEYS[event.key];
        if (!step) return;
        event.preventDefault();
        move(state.current.x + step[0] * 24, state.current.y + step[1] * 24);
      }}
    />
  );
}
