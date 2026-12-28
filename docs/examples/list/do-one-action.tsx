import { ActionButton, List, ListItem } from "@mulbit/react";

const More = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
    <path d="M5 12h.01M12 12h.01M19 12h.01" />
  </svg>
);

export default function DoOneAction() {
  return (
    <List variant="inset" style={{ width: 280 }}>
      {["제주 바다 기록", "겨울 준비물"].map((title) => (
        <ListItem
          key={title}
          href="#list"
          title={title}
          suffix={<ActionButton size="small" variant="ghost" icon={<More />} aria-label={`${title} 더 보기`} />}
        />
      ))}
    </List>
  );
}
