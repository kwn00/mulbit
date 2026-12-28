import { Avatar, List, ListItem } from "@mulbit/react";

export default function Shapes() {
  return (
    <List variant="inset" aria-label="대화" style={{ width: "min(100%, 340px)" }}>
      <ListItem prefix={<Avatar src="./bg/leaf.webp" />} title="나무" description="도착하면 알려드릴게요" />
      <ListItem prefix={<Avatar shape="squircle" src="./bg/reef.webp" />} title="느린 바다 모임" description="24명이 함께하고 있어요" />
      <ListItem prefix={<Avatar shape="squircle" src="./bg/mist.webp" />} title="찻집 물안개" description="오늘은 저녁 8시까지 열어요" />
    </List>
  );
}
