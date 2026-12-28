import { Card, CardHeader, CardMedia, TopNavigation } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const photos = [
  ["reef", "물속에 비친 빛", "오후 1시, 얕은 바다"],
  ["dusk", "마지막 배가 떠난 뒤", "저녁 7시, 노을 지는 만"],
  ["leaf", "수련 사이로", "오전 10시, 연못 숲길"],
  ["mist", "건너편이 보이지 않는 아침", "오전 6시, 안개 호수"],
];

export default function Preview() {
  return (
    <div style={{ width: "min(100%, 360px)", height: 560, borderRadius: 44, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div style={{ height: "100%", overflowY: "auto" }}>
        <TopNavigation.Root
          title="물가의 빛"
          headingLevel={2}
          leading={<TopNavigation.BackButton />}
          trailing={
            <>
              <TopNavigation.IconButton aria-label="저장하기" icon={icon("M6.500 4h11v16L12 16l-5.500 4z")} />
              <TopNavigation.IconButton aria-label="공유하기" icon={icon("M12 14.500V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1")} />
            </>
          }
        />
        <div style={{ display: "grid", gap: 16, padding: "4px 16px 24px" }}>
          {photos.map(([picture, title, place]) => (
            <Card key={title}>
              <CardMedia ratio={4 / 3}>
                <img src={`./bg/${picture}.webp`} alt="" />
              </CardMedia>
              <CardHeader title={title} description={place} />
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
