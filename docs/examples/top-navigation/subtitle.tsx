import { Text, TopNavigation, VStack } from "@mulbit/react";

const phone = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7.500 4l2.500 4.500-2 2a11 11 0 0 0 5.500 5.500l2-2 4.500 2.500c0 2-1.500 3.500-3.500 3.500C10 20 4 14 4 7.500 4 5.500 5.500 4 7.500 4z" />
  </svg>
);
const bubble = { maxWidth: "78%", padding: "10px 14px", borderRadius: 20 };

export default function Subtitle() {
  return (
    <div style={{ width: "min(100%, 360px)", height: 300, borderRadius: 36, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div style={{ height: "100%", overflowY: "auto" }}>
        <TopNavigation.Root
          title="은하"
          headingLevel={2}
          subtitle="방금 전에 접속"
          leading={<TopNavigation.BackButton />}
          trailing={<TopNavigation.IconButton aria-label="전화하기" icon={phone} />}
        />
        <VStack gap="x2" style={{ padding: "8px 16px 20px" }}>
          <Text style={{ ...bubble, alignSelf: "flex-start", background: "var(--mulbit-color-bg-neutral-weak)" }}>호수에 도착했어. 안개가 정말 짙다</Text>
          <Text style={{ ...bubble, alignSelf: "flex-start", background: "var(--mulbit-color-bg-neutral-weak)" }}>선착장 옆 벤치에 있을게</Text>
          <Text style={{ ...bubble, alignSelf: "flex-end", background: "var(--mulbit-color-bg-brand-weak)" }}>10분이면 가. 따뜻한 거 사 갈까?</Text>
        </VStack>
      </div>
    </div>
  );
}
