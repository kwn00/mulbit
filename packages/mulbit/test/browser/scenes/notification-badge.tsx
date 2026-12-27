import { useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Avatar } from "../../../src/components/avatar/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { Icon } from "../../../src/components/icon/index.ts";
import { NotificationBadge } from "../../../src/components/notification-badge/index.ts";
import { HStack, VStack } from "../../../src/components/stack/index.ts";

const Bell = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 10a6 6 0 1 1 12 0c0 4 1.500 5.500 2.500 6.500h-17C4.500 15.500 6 14 6 10zM10 20a2.200 2.200 0 0 0 4 0" />
  </svg>
);
const counts = [undefined, 1, 8, 12, 128] as const;

function All({ button }: { button: "glass" | "neutralWeak" }) {
  return (
    <VStack gap="x5">
      <HStack wrap gap="x8">
        {counts.map((count) => (
          <NotificationBadge key={String(count)} count={count}>
            <Icon size="large">
              <Bell />
            </Icon>
          </NotificationBadge>
        ))}
      </HStack>
      <HStack wrap gap="x8">
        {counts.map((count) => (
          <NotificationBadge key={String(count)} count={count} label="새 알림">
            <ActionButton variant={button} icon={<Bell />} aria-label="알림" />
          </NotificationBadge>
        ))}
      </HStack>
      <HStack wrap gap="x8">
        {counts.map((count) => (
          <NotificationBadge key={String(count)} count={count}>
            <Avatar src="/leaf.webp" alt="이서연" />
          </NotificationBadge>
        ))}
        <NotificationBadge>
          <Avatar src="/reef.webp" alt="이서연" size="large" />
        </NotificationBadge>
      </HStack>
      <HStack wrap gap="x4">
        <NotificationBadge />
        <NotificationBadge count={0} />
        <NotificationBadge count={3} />
        <NotificationBadge count={42} />
        <NotificationBadge count={420} />
        <NotificationBadge count={4200} max={999} />
      </HStack>
    </VStack>
  );
}

export default function Scene() {
  const [count, setCount] = useState(3);
  return (
    <VStack gap="x5" align="start" style={{ padding: 16 }}>
      <VStack style={{ padding: 16, borderRadius: 24, background: "var(--mulbit-color-bg-layer-default)" }}>
        <All button="neutralWeak" />
      </VStack>
      <GlassSurface style={{ padding: 16 }}>
        <All button="neutralWeak" />
      </GlassSurface>
      <HStack wrap gap="x6">
        <NotificationBadge count={count} label={`새 알림 ${count}개`}>
          <ActionButton variant="glass" icon={<Bell />} aria-label="알림" onClick={() => setCount(count ? 0 : 3)} />
        </NotificationBadge>
        <ActionButton
          variant="glass"
          aria-label="알림, 새 알림 2개"
          icon={
            <NotificationBadge count={2} label="새 알림 2개">
              <Bell />
            </NotificationBadge>
          }
        />
        <NotificationBadge>
          <Bell />
        </NotificationBadge>
        <NotificationBadge>
          <ActionButton variant="glass">받은 편지함</ActionButton>
        </NotificationBadge>
        <NotificationBadge count={5}>
          <ActionButton variant="brandSolid" size="large">
            장바구니
          </ActionButton>
        </NotificationBadge>
      </HStack>
    </VStack>
  );
}
