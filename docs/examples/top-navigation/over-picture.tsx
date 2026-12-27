import { HStack, Text, TopNavigation, VStack } from "mulbit";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function OverPicture() {
  return (
    <div style={{ position: "relative", width: "min(100%, 360px)", borderRadius: 40, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <TopNavigation.Root
        position="static"
        scrollEdge={false}
        style={{ position: "absolute", insetInline: 0, top: 0 }}
        leading={<TopNavigation.BackButton />}
        trailing={
          <>
            <TopNavigation.IconButton aria-label="저장하기" icon={icon("M6.500 4h11v16L12 16l-5.500 4z")} />
            <TopNavigation.IconButton aria-label="공유하기" icon={icon("M12 14.500V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1")} />
          </>
        }
      />
      <img src="./bg/dawn.webp" alt="새벽빛이 번진 하늘" style={{ display: "block", width: "100%", height: 280, objectFit: "cover" }} />
      <VStack gap="x1_5" style={{ padding: "20px 24px 28px" }}>
        <Text as="h2" textStyle="t7" weight="bold" style={{ margin: 0 }}>
          새벽 나루 작은 방
        </Text>
        <HStack justify="between">
          <Text tone="neutralMuted">두 사람, 하룻밤</Text>
          <Text weight="semibold">84,000원</Text>
        </HStack>
      </VStack>
    </div>
  );
}
