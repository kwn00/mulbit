import { Badge, Card, CardHeader, CardMedia } from "@mulbit/react";

const card = { flex: "1 1 220px", maxWidth: 280 } as const;

export default function Media() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20, width: "100%" }}>
      <Card style={card}>
        <CardMedia ratio={16 / 9}>
          <img src="./bg/leaf.webp" alt="잎 사이로 드는 빛" />
          <Badge variant="glass" style={{ position: "absolute", top: 12, insetInlineStart: 12 }}>
            사진 12장
          </Badge>
        </CardMedia>
        <CardHeader title="비 온 뒤의 숲" description="사진이 카드 끝까지 닿아요" />
      </Card>
      <Card style={card}>
        <CardMedia inset ratio={16 / 9}>
          <img src="./bg/dusk.webp" alt="노을이 진 하늘" />
        </CardMedia>
        <CardHeader title="긴 노을" description="둘레에 8px을 남기고, 모서리도 나란히 둥글어요" />
      </Card>
    </div>
  );
}
