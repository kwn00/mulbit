import { type CSSProperties, type PointerEvent, useEffect, useRef } from "react";
import { attachLens, useGlass } from "@mulbit/react";

const KEYS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Where the drop is at first, as shares of the picture. */
const START: [number, number] = [0.7, 0.36];
/** What is left of its speed after a second on its own. */
const DRAG = 0.03;

/**
 * A drop that swims over the picture on its own until somebody takes hold of it. It bends the page that
 * is really behind it. Safari cannot do that, and gets a copy of the picture and the word to bend. Let go in
 * motion, it glides on.
 */
export function FloatingLens({ size = 220, start = START }: { size?: number; start?: [number, number] }) {
  const node = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLSpanElement>(null);
  const pane = useGlass({ material: "clear", elevation: "floating", shape: "pill", refraction: false });
  const state = useRef({ x: 0, y: 0, held: false, taken: false, dx: 0, dy: 0, vx: 0, vy: 0, at: 0 });
  const glide = useRef(() => {});
  const align = useRef(() => {});

  const place = (x: number, y: number) => {
    const now = state.current;
    const area = node.current!.parentElement!;
    now.x = Math.min(area.clientWidth - size * 0.5, Math.max(-size * 0.5, x));
    now.y = Math.min(area.clientHeight - size * 0.5, Math.max(-size * 0.5, y));
    node.current!.style.transform = `translate(${now.x.toFixed(1)}px, ${now.y.toFixed(1)}px)`;
    align.current();
  };
  const move = (x: number, y: number) => {
    const now = state.current;
    const time = performance.now();
    const since = Math.max(8, time - now.at) / 1000;
    const [oldX, oldY] = [now.x, now.y];
    now.taken = true;
    now.at = time;
    place(x, y);
    // Smoothed, as a finger is not steady.
    now.vx = now.vx * 0.6 + ((now.x - oldX) / since) * 0.4;
    now.vy = now.vy * 0.6 + ((now.y - oldY) / since) * 0.4;
  };

  useEffect(() => {
    const drop = node.current!;
    const area = drop.parentElement!;
    // Two thirds of the way in are rim, so that it is a drop and no plate.
    const detach = attachLens(drop, { bezel: size, share: 0.33, bend: 2, dispersion: 0.045, light: 1.4, copy: copy.current });
    // What lies behind it once more, for Safari. Where it is not needed it stays hidden, and nothing is put in it.
    const behind = (Array.from(area.children) as HTMLElement[]).slice(0, Array.from(area.children).indexOf(drop));
    const twins: Array<readonly [HTMLElement, HTMLElement]> = [];
    align.current = () => {
      const sheet = copy.current!;
      if (sheet.hidden) return;
      if (!twins.length) for (const each of behind) twins.push([each, sheet.appendChild(each.cloneNode(true) as HTMLElement)]);
      const { left, top } = drop.getBoundingClientRect();
      const places = twins.map(([each]) => each.getBoundingClientRect());
      twins.forEach(([, twin], i) => {
        const at = places[i]!;
        Object.assign(twin.style, { inset: "auto", animation: "none", left: `${at.left - left}px`, top: `${at.top - top}px`, width: `${at.width}px`, height: `${at.height}px` });
      });
    };
    const now = state.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The water flows on under a drop that stands still, as long as anybody sees it.
    let flow = 0;
    let seen = true;
    const follow = () => {
      align.current();
      cancelAnimationFrame(flow);
      if (!copy.current!.hidden && !still && seen) flow = requestAnimationFrame(follow);
    };
    const wanted = new MutationObserver(follow);
    wanted.observe(copy.current!, { attributes: true, attributeFilter: ["hidden"] });
    const sizes = new ResizeObserver(follow);
    sizes.observe(area);
    const leave = () => {
      cancelAnimationFrame(flow);
      wanted.disconnect();
      sizes.disconnect();
      detach();
      twins.forEach(([, twin]) => twin.remove());
    };
    const swimTo = (t: number) =>
      place(
        area.clientWidth * (start[0] + 0.17 * Math.sin(t * 0.31)) - size / 2,
        area.clientHeight * (start[1] + 0.12 * Math.sin(t * 0.47)) - size / 2,
      );
    swimTo(0);
    if (still) return leave;
    let frame = 0;
    let last = 0;
    let swum = 0;
    const step = (time: number) => {
      const since = Math.min(0.05, (time - (last || time)) / 1000);
      last = time;
      frame = 0;
      if (!seen || now.held) return void (last = 0);
      if (!now.taken) swimTo((swum += since));
      else {
        const left = DRAG ** since;
        place(now.x + now.vx * since, now.y + now.vy * since);
        now.vx *= left;
        now.vy *= left;
        if (Math.hypot(now.vx, now.vy) < 4) return void (last = 0);
      }
      frame = requestAnimationFrame(step);
    };
    const go = () => void (frame ||= requestAnimationFrame(step));
    glide.current = go;
    const sight = new IntersectionObserver(([record]) => {
      seen = record!.isIntersecting;
      if (!seen) return;
      go();
      follow();
    });
    sight.observe(area);
    return () => {
      cancelAnimationFrame(frame);
      sight.disconnect();
      leave();
    };
  }, [size, start]);

  const release = () => {
    const now = state.current;
    if (!now.held) return;
    now.held = false;
    // It was held still before it was let go.
    if (performance.now() - now.at > 80) now.vx = now.vy = 0;
    glide.current();
  };

  return (
    <div
      ref={node}
      className={`${pane.className} lens`}
      // As clear as it is made, however solid the reader wants the glass. That is for what is written on it, and here
      // is nothing written: the veil would only make a grey disc of the drop.
      style={{ width: size, height: size, "--mulbit-glass-tinting": 0.5 } as CSSProperties}
      role="img"
      aria-label="끌어서 옮길 수 있는 유리 렌즈. 화살표 키로도 움직입니다."
      tabIndex={0}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        Object.assign(state.current, { held: true, taken: true, dx: event.clientX - state.current.x, dy: event.clientY - state.current.y, vx: 0, vy: 0, at: performance.now() });
      }}
      onPointerMove={(event) => state.current.held && move(event.clientX - state.current.dx, event.clientY - state.current.dy)}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(event) => {
        const step = KEYS[event.key];
        if (!step) return;
        event.preventDefault();
        move(state.current.x + step[0] * 24, state.current.y + step[1] * 24);
        state.current.vx = state.current.vy = 0;
      }}
    >
      <span ref={copy} className="lens-copy" aria-hidden hidden />
    </div>
  );
}
