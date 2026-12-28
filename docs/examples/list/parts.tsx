import { Badge, List, ListItem } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const image = icon("M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 16l4.5-4.5L14 17l2.5-2.5L20 18M15.5 9h.01");
const film = icon("M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 10.5l5-3v9l-5-3");
const note = icon("M6 3h8l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 3v5h5M8 13h8M8 17h5");

export default function Parts() {
  return (
    <List variant="inset" style={{ width: "min(100%, 360px)" }}>
      <ListItem prefix={image} title="사진" description="1,204장" suffix="32.1GB" />
      <ListItem prefix={film} title="동영상" description="48개" suffix="14.6GB" />
      <ListItem prefix={note} title="문서" suffix={<Badge tone="brand">새로 나옴</Badge>} />
    </List>
  );
}
