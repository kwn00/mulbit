/**
 * Glass over loud pictures and small text, close up, to set beside a photograph of the real thing. `part` picks
 * what is shown: `bar` (422 × 237), `dark` (220 × 123), `clear` (320 × 180), `tint` (320 × 180), `menu` (360 × 420).
 */
import type { CSSProperties, ReactNode } from "react";
import { BottomNavigation } from "../../../src/components/bottom-navigation/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";

const part = new URLSearchParams(location.search).get("part") ?? "bar";
const at = (left: number, top: number, width?: number, height?: number, more?: CSSProperties): CSSProperties => ({ position: "absolute", left, top, width, height, ...more });
const Icon = ({ size = 24, children }: { size?: number; children: ReactNode }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
);

function Letters() {
  return (
    <svg width="163" height="217" viewBox="0 0 163 217" style={at(130, -83)} fontFamily="Arial, sans-serif" fontWeight="900" aria-hidden>
      <rect width="163" height="217" fill="#e6c300" />
      <g stroke="#000" strokeWidth="9" strokeLinejoin="round">
        <text x="8" y="146" fontSize="62" fill="#ff7fa8">N</text>
        <text x="44" y="132" fontSize="66" fill="#e6c300">U</text>
        <text x="96" y="124" fontSize="52" fill="#22b6dd">Y</text>
        <circle cx="134" cy="98" r="13" fill="#0fa0c0" />
      </g>
      <g strokeLinejoin="round">
        <path d="M10 130h34v30q-14 6-24-2z" fill="#22d8f0" stroke="#111" strokeWidth="6" />
        <path d="M46 146q20-14 30 6t-4 34h-26q-10-22 0-40z" fill="#ff7fa8" stroke="#ff7fa8" strokeWidth="3" />
        <path d="M80 128l28-4 6 30-26 8z" fill="#f9d84a" stroke="#ff7fa8" strokeWidth="3" />
        <circle cx="90" cy="134" r="3" fill="#ff7fa8" /><circle cx="100" cy="140" r="3" fill="#ff7fa8" /><circle cx="92" cy="148" r="3" fill="#ff7fa8" />
        <path d="M118 126q14 2 12 16t-12 10z" fill="#1b2430" stroke="#111" strokeWidth="4" />
        <path d="M8 176q24-12 40 4l-26 6z" fill="#16181d" />
      </g>
    </svg>
  );
}

function Bar() {
  return (
    <main style={{ position: "relative", width: 422, maxWidth: "100%", height: 237, overflow: "hidden", background: "#ebebeb" }}>
      <div style={at(0, 0, 118, 134, { background: "linear-gradient(#c98f9c, #f0956a 30%, #d9713f 52%, #54323a 58%, #8a5a48 64%, #6d4a55 80%, #b3743c 90%, #503a4a)" })} />
      <i style={at(37, 16, 11, 118, { background: "#5a2620" })} />
      <i style={at(9, 56, 24, 30, { background: "#b9583f" })} />
      <i style={at(82, 60, 9, 74, { background: "#4a2028" })} />
      <Letters />
      <div style={at(304, 0, 118, 134, { background: "linear-gradient(#f0c200, #ffb000 50%, #f09a00)" })} />
      <svg width="118" height="134" style={at(304, 0)} aria-hidden>
        <path d="M30 14L70-20h60v76l-30-2z" fill="#ff2f63" />
        <path d="M36 40q20-12 34 6t2 34q-22 16-34-6t-2-34z" fill="#f04a9a" />
        <circle cx="106" cy="62" r="24" fill="#ff3340" />
        <path d="M84 78l26 6-4 26-28-4z" fill="#ff3f70" />
        <circle cx="52" cy="112" r="13" fill="#ff3550" /><circle cx="78" cy="114" r="8" fill="#e8204a" /><circle cx="36" cy="110" r="9" fill="#e82aa0" />
      </svg>
      <span style={at(131, 139, undefined, undefined, { fontSize: 16.5, whiteSpace: "nowrap" })}>새로 나온 곡</span>
      <span style={at(305, 139, undefined, undefined, { fontSize: 16.5, whiteSpace: "nowrap" })}>아침을 여는 곡</span>
      {[[-2, "Music C"], [131, "Pure Music Latina"], [305, "Pure Music Pop"]].map(([left, text]) => (
        <span key={text} data-imitated style={at(Number(left), 158, undefined, undefined, { fontSize: 16, color: "#8d8d8d", whiteSpace: "nowrap" })}>{text}</span>
      ))}
      <GlassSurface shape="pill" elevation="bar" style={at(28.6, 59.2, 364, 48)}>
        <i style={at(16.500, 9, 30, 30, { borderRadius: 6, background: "linear-gradient(135deg, #7a8088, #5c86c0 50%, #4a4f57)" })} />
        <strong style={at(55.5, 7, undefined, undefined, { fontSize: 14, lineHeight: "18px", fontWeight: 600 })}>여름밤의 물빛</strong>
        <span style={at(55.5, 23, undefined, undefined, { fontSize: 13.5, lineHeight: "18px", whiteSpace: "nowrap" })}>파도와 나, 그리고 바다</span>
        <svg width="80" height="18" viewBox="0 0 80 18" style={at(280, 15.5)} fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M2 2.500v13l12-6.500zM41 3v12l11-6zM53 3v12l11-6z" />
        </svg>
      </GlassSurface>
      <BottomNavigation.Root aria-label="Main" position="static" defaultValue="new" style={at(28.600, 116, 364, 62)}>
        <BottomNavigation.Item value="home" icon={<Icon><path fill="currentColor" d="M12 3.500L3.500 11v9h5.500v-6h6v6h5.500v-9z" /></Icon>}>홈</BottomNavigation.Item>
        <BottomNavigation.Item value="new" icon={<Icon><path fill="currentColor" d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></Icon>}>새 음악</BottomNavigation.Item>
        <BottomNavigation.Item value="radio" icon={<Icon><circle cx="12" cy="12" r="1.500" fill="currentColor" /><path d="M8.500 8.500a5 5 0 0 0 0 7M15.500 8.500a5 5 0 0 1 0 7M5 6a9 9 0 0 0 0 12M19 6a9 9 0 0 1 0 12" /></Icon>}>라디오</BottomNavigation.Item>
        <BottomNavigation.Item value="library" icon={<Icon><path fill="currentColor" d="M4 9h16v12H4z" /><path d="M6 5.500h12M8 2.500h8" /></Icon>}>보관함</BottomNavigation.Item>
        <BottomNavigation.Item value="search" icon={<Icon><circle cx="10.500" cy="10.500" r="7" /><path d="M16 16l5 5" /></Icon>}>찾기</BottomNavigation.Item>
      </BottomNavigation.Root>
    </main>
  );
}

function Dark() {
  return (
    <main data-mulbit-theme="dark" style={{ position: "relative", width: 220, height: 123, overflow: "hidden", background: "#000" }}>
      <div style={at(12, 23.500, 240, 200, { borderRadius: 34, background: "linear-gradient(160deg, #0079a4, #006a96 45%, #004a75)" })} />
      <GlassSurface shape="pill" elevation="bar" style={at(31, 8.500, 140, 44, { display: "flex", justifyContent: "space-around", alignItems: "center", paddingInline: 14, color: "#8ff" })}>
        <Icon><path d="M3 5h18v14H3zM12 9v6M9 12h6" /></Icon>
        <Icon><path d="M7 3h10v18l-5-5-5 5z" /></Icon>
        <Icon><path strokeWidth="4" d="M4 12h0M12 12h0M20 12h0" /></Icon>
      </GlassSurface>
    </main>
  );
}

const Pause = () => <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden><rect x="4" y="2" width="6" height="20" rx="1.500" /><rect x="14" y="2" width="6" height="20" rx="1.500" /></svg>;
const Back = ({ size = 28 }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" stroke="currentColor" strokeWidth="1.500" strokeLinejoin="round" aria-hidden><path d="M18 5v14L8 12zM5 5h1.500v14H5z" /></svg>;
const round = (x: number, y: number, size: number): CSSProperties => at(x - size / 2, y - size / 2, size, size, { display: "grid", placeItems: "center" });

function Clear() {
  return (
    <main style={{ position: "relative", width: 320, height: 180, overflow: "hidden", background: "linear-gradient(#2a5f9c, #4f92c6 50%, #8dbfe0)" }}>
      <svg width="320" height="180" style={at(0, 0)} aria-hidden>
        <path d="M152 100q4 40 2 90" stroke="#7a9a20" strokeWidth="5" fill="none" />
        <path d="M150 110Q104 88 96 78q8-12 26-20 14 2 24 14 4-20 12-34l14 4q4 30-6 60z" fill="#f08a10" />
        <path d="M150 110Q120 96 104 82q22 0 40 14z" fill="#b8380c" />
        <path d="M140 72q12 14 14 34 10-26 8-62-14 6-22 28z" fill="#e06a08" />
      </svg>
      <GlassSurface material="clear" shape="pill" style={round(101, 92, 38)}><Back size={24} /></GlassSurface>
      <GlassSurface material="clear" shape="pill" style={round(160, 92, 54)}><Pause /></GlassSurface>
      <GlassSurface material="clear" shape="pill" style={{ ...round(219, 92, 38), rotate: "180deg" }}><Back size={24} /></GlassSurface>
    </main>
  );
}

function Tint() {
  const rows = [["#d8293a", "-0.24"], ["", "98.11"], ["#12b83a", "+2.18"], ["", "27.52"], ["#12b83a", "+1.02"]];
  return (
    <main style={{ position: "relative", width: 320, height: 180, overflow: "hidden", background: "#000" }}>
      {rows.map(([fill, text], i) => (
        <b key={text} style={at(108, -8 + i * 34, 44, 18, { borderRadius: 4, background: fill, color: "#fff", font: "600 12px/18px Arial", textAlign: "right", paddingRight: 4 })}>{text}</b>
      ))}
      <GlassSurface material="brand" shape="pill" style={at(76, 65, 100, 48, { display: "grid", placeItems: "center", fontSize: 18, "--mulbit-color-bg-brand-solid": "#3a9a10" } as CSSProperties)}>Buy 16</GlassSurface>
      <div style={at(190, 0, 130, 180, { background: "url(/dawn.webp) center/200% 200%" })} />
      <GlassSurface material="critical" shape="pill" style={round(254, 90, 88)}><Pause /></GlassSurface>
    </main>
  );
}

function Menu() {
  return (
    <main style={{ position: "relative", width: 360, height: 420, overflow: "hidden", background: "#7f8588" }}>
      <div style={at(42, 0, 380, 420, { borderRadius: 44, background: "#dedede", overflow: "hidden" })}>
        <div style={at(0, 0, 380, 358, { background: "radial-gradient(120% 90% at 40% 100%, #e8d020, #d6b800 40%, #b04038 70%, #7a2030)" })} />
        <svg width="380" height="358" style={at(0, 0)} fill="none" strokeLinecap="round" aria-hidden>
          <path d="M150-10Q300 180 300 360M80 90Q240 240 250 350M60 30Q220 200 280 330" stroke="#c06070" strokeWidth="16" />
        </svg>
      </div>
      <GlassSurface material="thick" elevation="floating" style={at(70, 28, 250, 358, { padding: "20px 26px", fontSize: 17, lineHeight: "42px" })}>
        {["Attach file", "Record audio", "Playground", "Choose a photo", "Take a photo", "Scan documents", "Scan text"].map((text) => <div key={text}>{text}</div>)}
      </GlassSurface>
    </main>
  );
}

const parts: Record<string, () => ReactNode> = { bar: Bar, dark: Dark, clear: Clear, tint: Tint, menu: Menu };
const Part = parts[part] ?? Bar;

export default function Scene() {
  return <Part />;
}
