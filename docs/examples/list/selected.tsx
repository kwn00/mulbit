import { useState } from "react";
import { Avatar, Card, List, ListItem, NotificationBadge, Text } from "@mulbit/react";

const rooms = [
  { id: "walk", picture: "reef", name: "느린 바다 모임", last: "내일은 등대 앞에서 만나요", time: "오후 2시", unread: 0 },
  { id: "forest", picture: "leaf", name: "숲 읽기", last: "사진을 올려두었어요", time: "오전 11시", unread: 3 },
  { id: "tea", picture: "mist", name: "찻집 나무", last: "예약을 확인했어요", time: "어제", unread: 0 },
];

export default function Selected() {
  const [open, setOpen] = useState("walk");

  return (
    <Card padding="none" style={{ width: "min(100%, 380px)" }}>
      <List aria-label="대화">
        {rooms.map((room) => (
          <ListItem
            key={room.id}
            selected={room.id === open}
            onClick={() => setOpen(room.id)}
            prefix={<Avatar src={`./bg/${room.picture}.webp`} shape="squircle" />}
            title={room.name}
            description={room.last}
            suffix={
              room.unread && room.id !== open ? (
                <NotificationBadge count={room.unread} label={`새 메시지 ${room.unread}개`} />
              ) : (
                <Text textStyle="t3" tone="neutralMuted">
                  {room.time}
                </Text>
              )
            }
          />
        ))}
      </List>
    </Card>
  );
}
