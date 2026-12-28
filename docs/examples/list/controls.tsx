import { ActionButton, List, ListHeader, ListItem, Switch } from "@mulbit/react";

const Trash = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4l.8-12.5M10.2 11v5M13.8 11v5" />
  </svg>
);

/** 회색 바탕의 화면 한 부분 */
const screen = { width: "min(100%, 384px)", padding: "8px 12px 12px", borderRadius: 36, background: "var(--mulbit-color-bg-layer-basement)" };

export default function Controls() {
  return (
    <div style={screen}>
      <ListHeader id="places" suffix="세 곳">
        물때 알림을 받는 해변
      </ListHeader>
      <List variant="inset" aria-labelledby="places">
        <ListItem render={<label htmlFor="every" />} title="매일 아침 알림" suffix={<Switch id="every" defaultChecked />} />
        {["협재", "월정리", "함덕"].map((place) => (
          <ListItem
            key={place}
            href="#list"
            title={place}
            suffix={<ActionButton size="small" variant="ghost" icon={<Trash />} aria-label={`${place} 지우기`} />}
          />
        ))}
      </List>
    </div>
  );
}
