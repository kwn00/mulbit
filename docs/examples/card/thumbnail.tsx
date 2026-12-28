import { Card, CardHeader, CardMedia } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ width: 184, gap: 12, paddingBlockEnd: 14 }}>
      <CardMedia style={{ height: 78 }}>
        <img src="./bg/reef.webp" alt="" />
      </CardMedia>
      <CardHeader title="바다 산책" />
    </Card>
  );
}
