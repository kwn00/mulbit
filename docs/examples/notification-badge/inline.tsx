import { Avatar, List, ListItem, NotificationBadge } from "@mulbit/react";

const rooms = [
  ["leaf", "나무", "사진을 올려두었어요", 12],
  ["dawn", "이서연", "내일 아침에 만나요", 1],
  ["mist", "하늘", "좋아요", 0],
] as const;

export default function Inline() {
  return (
    <List variant="inset" aria-label="대화" style={{ width: "min(100%, 360px)" }}>
      {rooms.map(([picture, name, last, unread]) => (
        <ListItem
          key={name}
          href="#notification-badge"
          prefix={<Avatar src={`./bg/${picture}.webp`} />}
          title={name}
          description={last}
          suffix={<NotificationBadge count={unread} label={`새 메시지 ${unread}개`} />}
        />
      ))}
    </List>
  );
}
