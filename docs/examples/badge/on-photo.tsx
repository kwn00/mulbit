import { Badge, Card, CardHeader, CardMedia } from "@mulbit/react";

const places = [
  { picture: "reef", title: "산호가 보이는 바다", word: "사진 24장", tone: "neutral" },
  { picture: "leaf", title: "비 온 뒤의 숲", word: "오늘 마감", tone: "critical" },
] as const;
const corner = { position: "absolute", insetBlockEnd: 12, insetInlineStart: 12 } as const;

export default function OnPhoto() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, width: "100%" }}>
      {places.map(({ picture, title, word, tone }) => (
        <Card key={picture} style={{ flex: "1 1 200px", maxWidth: 260 }}>
          <CardMedia ratio={3 / 2}>
            <img src={`./bg/${picture}.webp`} alt="" />
            <Badge variant="glass" tone={tone} style={corner}>
              {word}
            </Badge>
          </CardMedia>
          <CardHeader title={title} />
        </Card>
      ))}
    </div>
  );
}
