import { List, ListItem, Switch } from "@mulbit/react";

export default function InList() {
  return (
    <List variant="inset" style={{ width: "min(100%, 360px)" }}>
      <ListItem title="와이파이" description="바닷가 카페" render={<label htmlFor="wifi" />} suffix={<Switch id="wifi" aria-label="와이파이" defaultChecked />} />
      <ListItem title="블루투스" render={<label htmlFor="bluetooth" />} suffix={<Switch id="bluetooth" aria-label="블루투스" />} />
      <ListItem title="저전력 모드" render={<label htmlFor="power" />} suffix={<Switch id="power" aria-label="저전력 모드" />} />
    </List>
  );
}
