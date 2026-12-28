import { Badge, List, ListHeader, ListItem } from "@mulbit/react";

/** 회색 바탕의 화면 한 부분 */
const screen = { width: "min(100%, 384px)", padding: "8px 12px 12px", borderRadius: 36, background: "var(--mulbit-color-bg-layer-basement)" };

export default function Preview() {
  return (
    <div style={screen}>
      <ListHeader id="bookings">내 예약</ListHeader>
      <List variant="inset" aria-labelledby="bookings">
        <ListItem title="새벽 바다 수영" description="1월 2일 토요일" suffix={<Badge tone="positive">확정</Badge>} />
        <ListItem title="등대까지 걷기" description="1월 9일 토요일" suffix={<Badge tone="warning">입금 전</Badge>} />
        <ListItem title="찻집에서 책 읽기" description="12월 19일 토요일" suffix={<Badge>다녀옴</Badge>} />
      </List>
    </div>
  );
}
