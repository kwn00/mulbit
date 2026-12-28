import { ActionButton, List, ListItem } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const actions = [
  ["고치기", icon("M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z")],
  ["보내기", icon("M12 15V4M8 7.5L12 3.5l4 4M5 13v6h14v-6")],
  ["지우기", icon("M4 7h16M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4l.8-12.5")],
] as const;

export default function DontManyActions() {
  return (
    <List variant="inset" style={{ width: 280 }}>
      {["제주 바다 기록", "겨울 준비물"].map((title) => (
        <ListItem
          key={title}
          href="#list"
          title={title}
          suffix={actions.map(([name, picture]) => (
            <ActionButton key={name} size="small" variant="neutralWeak" icon={picture} aria-label={`${title} ${name}`} />
          ))}
        />
      ))}
    </List>
  );
}
