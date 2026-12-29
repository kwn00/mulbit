import { type CSSProperties, type ReactNode, useRef, useState } from "react";
import { GlassGroup, GlassGroupItem } from "../../../src/components/glass-group/index.ts";
import { PlusIcon, SearchIcon } from "../../../src/icons.tsx";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const HEART = "M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z";
const SHARE = "M12 15V3.500M8 7l4-3.500L16 7M6 11H5v9.500h14V11h-1";
const PLUS = "M12 5v14M5 12h14";
const BAG = "M5 8h14v12.500H5zM9 8V6.500a3 3 0 0 1 6 0V8";
const PEN = "M4.500 19.500l1-4L16 5a2.120 2.120 0 0 1 3 3L8.500 18.500z";
const PHOTO = "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4";
const PIN = "M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0C18.500 15 12 21 12 21zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z";

const round: CSSProperties = { width: 44, height: 44, display: "grid", placeItems: "center" };
const word: CSSProperties = { height: 44, padding: "0 18px", display: "grid", placeItems: "center", fontWeight: 600 };
const row: CSSProperties = { display: "flex", alignItems: "center", gap: 12 };

function Button({ label, children, onClick, id, union, style, shape }: { label: string; children: ReactNode; onClick?: () => void; id?: string; union?: string | undefined; style?: CSSProperties; shape?: "pill" | "rounded" }) {
  return (
    <GlassGroupItem render={<button type="button" onClick={onClick} />} aria-label={label} id={id} union={union} shape={shape} style={{ ...round, ...style }}>
      {children}
    </GlassGroupItem>
  );
}

/** A button from which its actions drop out, and into which they go back. */
function SpeedDial() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    toggle.current?.focus();
  };
  return (
    <GlassGroup
      spacing={12}
      elevation="bar"
      role="group"
      aria-label="새로 만들기"
      style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "end", gap: 14, height: 300, width: 64 }}
      onKeyDown={(event) => event.key === "Escape" && open && close()}
    >
      {open &&
        [
          ["장소", PIN],
          ["사진", PHOTO],
          ["글", PEN],
        ].map(([label, path]) => (
          <Button key={label} label={label!} onClick={close} shape="rounded" style={{ width: 60, height: 60, borderRadius: 20 }}>
            {icon(path!)}
          </Button>
        ))}
      <GlassGroupItem
        render={<button ref={toggle} type="button" aria-expanded={open} onClick={() => setOpen(!open)} />}
        id="dial"
        aria-label={open ? "닫기" : "새로 만들기"}
        style={{ ...round, width: 52, height: 52 }}
      >
        <span style={{ display: "grid", rotate: open ? "45deg" : "0deg", transition: "rotate .3s" }}>{icon(PLUS)}</span>
      </GlassGroupItem>
    </GlassGroup>
  );
}

/** A toolbar that changes with the page: what it had flows into what it has. */
function Toolbar() {
  const [state, setState] = useState(0);
  const next = () => setState((state + 1) % 3);
  return (
    <GlassGroup spacing={9} role="toolbar" aria-label="도구" style={{ ...row, gap: 0, justifyContent: "end", width: 220 }}>
      {state === 0 && (
        <>
          <Button key="heart" label="찜" union="a">{icon(HEART)}</Button>
          <Button key="share" label="공유" union="a">{icon(SHARE)}</Button>
        </>
      )}
      {state === 2 && (
        <GlassGroupItem key="one" union="a" style={{ ...round, width: 36, fontWeight: 600, fontSize: 18 }}>
          1
        </GlassGroupItem>
      )}
      <Button key="plus" label="추가" union="a" id="tool" onClick={next}>{icon(PLUS)}</Button>
      {state === 2 && (
        <Button key="bag" label="담기" style={{ marginInlineStart: 12 }}>
          {icon(BAG)}
        </Button>
      )}
    </GlassGroup>
  );
}

/** One button that becomes three. */
function Choose() {
  const [open, setOpen] = useState(false);
  return (
    <GlassGroup spacing={12} style={{ ...row, justifyContent: "center", width: 320, maxWidth: "calc(100vw - 64px)" }}>
      {open ? (
        <>
          <Button key="circle" label="원">{icon("M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z")}</Button>
          <Button key="triangle" label="세모">{icon("M12 4.500l8.500 14.500h-17z")}</Button>
          <GlassGroupItem key="done" render={<button type="button" onClick={() => setOpen(false)} />} style={word} id="done">
            완료
          </GlassGroupItem>
        </>
      ) : (
        <GlassGroupItem key="select" render={<button type="button" onClick={() => setOpen(true)} />} style={word} id="select">
          선택
        </GlassGroupItem>
      )}
    </GlassGroup>
  );
}

/** Buttons that lie in one piece of glass, or each in its own. */
function Join() {
  const [joined, setJoined] = useState(true);
  const union = joined ? "bar" : undefined;
  return (
    <GlassGroup spacing={9} style={{ ...row, gap: joined ? 0 : 12 }}>
      <Button label="붙이고 떼기" id="join" union={union} onClick={() => setJoined(!joined)}>{icon(HEART)}</Button>
      <Button label="찾기" union={union}><SearchIcon width={22} height={22} /></Button>
      <Button label="더하기" union={union}><PlusIcon width={22} height={22} /></Button>
    </GlassGroup>
  );
}

/** A drop that is dragged into another one. */
function Drops() {
  const [place, setPlace] = useState({ x: 0, y: 0 });
  const start = useRef<{ x: number; y: number } | null>(null);
  const x = Number(new URLSearchParams(location.search).get("x") ?? 0);
  return (
    <GlassGroup spacing={24} style={{ ...row, gap: 40, height: 100 }} id="drops">
      <GlassGroupItem
        id="drag"
        role="img"
        aria-label="끌 수 있는 물방울"
        style={{ width: 72, height: 72, touchAction: "none", cursor: "grab", transform: `translate(${place.x + x}px, ${place.y}px)` }}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          start.current = { x: event.clientX - place.x, y: event.clientY - place.y };
        }}
        onPointerMove={(event) => start.current && setPlace({ x: event.clientX - start.current.x, y: event.clientY - start.current.y })}
        onPointerUp={() => (start.current = null)}
      />
      <GlassGroupItem style={{ width: 130, height: 72 }} />
    </GlassGroup>
  );
}

export default function Scene() {
  return (
    <div style={{ padding: 32, display: "flex", gap: 28, flexWrap: "wrap", alignItems: "start" }}>
      <div style={{ display: "grid", gap: 28, justifyItems: "start" }}>
        <Toolbar />
        <Choose />
        <Join />
        <Drops />
        <GlassGroup spacing={12} style={{ ...row, gap: 6 }}>
          <Button label="하나">1</Button>
          <Button label="둘">2</Button>
          <GlassGroupItem style={word}>이어집니다</GlassGroupItem>
        </GlassGroup>
      </div>
      <SpeedDial />
    </div>
  );
}
