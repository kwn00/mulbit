import { List, ListItem } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Thumbnail() {
  return (
    <List variant="inset" style={{ width: 224 }}>
      <ListItem prefix={icon("M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9 16.5a4.2 4.2 0 0 1 6 0M12 20h.01")} title="Wi-Fi" suffix="켬" />
      <ListItem prefix={icon("M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z")} title="방해 금지" suffix="끔" />
    </List>
  );
}
