import { Avatar, List, ListItem } from "@mulbit/react";

export default function DoShapes() {
  return (
    <List variant="inset" style={{ width: 250 }}>
      <ListItem prefix={<Avatar src="./bg/leaf.webp" />} title="나무" />
      <ListItem prefix={<Avatar shape="squircle" src="./bg/mist.webp" />} title="나무 찻집" />
    </List>
  );
}
