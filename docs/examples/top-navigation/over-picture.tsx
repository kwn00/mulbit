import { Card, CardHeader, CardMedia, Text, TopNavigation, VStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const rooms = [
  ["dawn", "새벽 방", "84,000원"],
  ["mist", "안개 방", "92,000원"],
];

export default function OverPicture() {
  return (
    <div style={{ width: "min(100%, 360px)", height: 480, borderRadius: 40, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div style={{ height: "100%", overflowY: "auto" }}>
        <TopNavigation.Root
          title="밤바다 여관"
          headingLevel={2}
          // 사진이 바 아래까지 올라옵니다.
          style={{ marginBottom: -60 }}
          leading={<TopNavigation.BackButton />}
          trailing={
            <>
              <TopNavigation.IconButton aria-label="저장하기" icon={icon("M6.500 4h11v16L12 16l-5.500 4z")} />
              <TopNavigation.IconButton aria-label="공유하기" icon={icon("M12 14.500V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1")} />
            </>
          }
        />
        <img src="./bg/reef-night.webp" alt="달빛이 비치는 밤바다" style={{ display: "block", width: "100%", height: 300, objectFit: "cover" }} />
        <VStack gap="x4" style={{ padding: "20px 16px 28px" }}>
          <Text as="p" style={{ margin: "0 8px" }}>
            방마다 창이 바다로 나 있어요. 불을 끄면 물결이 천장에 비쳐요.
          </Text>
          {rooms.map(([picture, name, price]) => (
            <Card key={name}>
              <CardMedia ratio={2}>
                <img src={`./bg/${picture}.webp`} alt="" />
              </CardMedia>
              <CardHeader title={name} description={`하룻밤 ${price}`} />
            </Card>
          ))}
        </VStack>
      </div>
    </div>
  );
}
