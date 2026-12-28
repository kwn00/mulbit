import { Card, CardHeader, CardMedia, HStack, VStack } from "@mulbit/react";

const places = [
  ["reef", "산호가 보이는 얕은 바다", "걸어서 5분, 물이 맑은 날이 많아요"],
  ["mist", "안개가 걷히는 언덕", "차로 20분, 해 뜰 때가 좋아요"],
] as const;

export default function Press() {
  return (
    <VStack gap="x3" style={{ width: "min(100%, 400px)" }}>
      {places.map(([picture, title, description]) => (
        <Card key={picture} render={<a href="#card" />}>
          <HStack gap="x4">
            <CardMedia ratio={1} style={{ width: 72 }}>
              <img src={`./bg/${picture}.webp`} alt="" />
            </CardMedia>
            <CardHeader title={title} description={description} style={{ flex: 1 }} />
          </HStack>
        </Card>
      ))}
    </VStack>
  );
}
