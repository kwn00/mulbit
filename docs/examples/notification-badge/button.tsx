import { useState } from "react";
import { ActionButton, HStack, NotificationBadge } from "@mulbit/react";

const Bell = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 2.5 6.5h-17C4.5 15.5 6 14 6 10zM10 20a2.2 2.2 0 0 0 4 0" />
  </svg>
);

export default function Button() {
  const [unread, setUnread] = useState(2);

  return (
    <HStack gap="x4">
      <NotificationBadge count={unread}>
        <ActionButton
          variant="glass"
          icon={<Bell />}
          aria-label={unread ? `알림, 새 알림 ${unread}개` : "알림"}
          onClick={() => setUnread(0)}
        />
      </NotificationBadge>
      <ActionButton variant="glass" onClick={() => setUnread(unread + 1)}>
        새 알림 받기
      </ActionButton>
    </HStack>
  );
}
