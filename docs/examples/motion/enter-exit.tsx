import { useState } from "react";
import { ActionButton, GlassSurface, Text, VStack } from "@mulbit/react";

const move = (name: "enter" | "exit") =>
  ["opacity", "scale"].map((property) => `${property} var(--mulbit-duration-${name}) var(--mulbit-easing-${name})`).join(", ");

export default function EnterExit() {
  const [open, setOpen] = useState(true);
  return (
    <VStack gap="x6" align="center">
      {/* 유리를 감싼 요소가 아니라 유리 자체의 opacity를 움직입니다. */}
      <GlassSurface
        material="thick"
        elevation="floating"
        aria-hidden={!open}
        style={{
          width: 280,
          padding: 20,
          opacity: open ? 1 : 0,
          scale: open ? "1" : "var(--mulbit-scale-enter)",
          transition: move(open ? "enter" : "exit"),
        }}
      >
        <Text as="p" weight="semibold" tone="onGlass">
          곧 비가 그쳐요
        </Text>
        <Text as="p" textStyle="t4" tone="onGlassMuted">
          4시 반쯤 나가면 젖지 않아요.
        </Text>
      </GlassSurface>
      <ActionButton onClick={() => setOpen(!open)}>{open ? "닫기" : "열기"}</ActionButton>
    </VStack>
  );
}
