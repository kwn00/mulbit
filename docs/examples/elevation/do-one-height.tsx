import { ActionButton, List, ListItem } from "mulbit";

export default function DoOneHeight() {
  return (
    <div style={{ position: "relative", width: "min(100%, 270px)" }}>
      <List variant="inset">
        <ListItem title="물안경" />
        <ListItem title="오리발" />
        <ListItem title="구명조끼" />
      </List>
      <ActionButton variant="glass" style={{ position: "absolute", right: 12, bottom: 12 }}>
        준비물 추가
      </ActionButton>
    </div>
  );
}
