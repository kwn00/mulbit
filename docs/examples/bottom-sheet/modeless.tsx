import { useState } from "react";
import { ActionButton, BottomSheet, Card, CardMedia, SegmentedControl, SegmentedControlItem, Text } from "@mulbit/react";

const places: Record<string, { name: string; picture: string; about: string }> = {
  lake: { name: "안개 호수", picture: "mist", about: "아침 여섯 시에 안개가 가장 짙어요. 한 바퀴 도는 데 40분쯤 걸려요." },
  pond: { name: "연못 숲길", picture: "leaf", about: "수련이 피기 시작했어요. 나무 그늘이 이어져서 한낮에 걸어도 시원해요." },
  bay: { name: "노을 지는 만", picture: "dusk", about: "해는 저녁 7시 42분에 져요. 방파제 끝에 앉을 자리가 있어요." },
};

export default function Modeless() {
  const [id, setId] = useState("lake");
  const place = places[id]!;

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <CardMedia ratio={3 / 2}>
        <img src={`./bg/${place.picture}.webp`} alt={place.name} />
      </CardMedia>
      <SegmentedControl aria-label="장소" fullWidth value={id} onValueChange={setId}>
        <SegmentedControlItem value="lake">호수</SegmentedControlItem>
        <SegmentedControlItem value="pond">연못</SegmentedControlItem>
        <SegmentedControlItem value="bay">만</SegmentedControlItem>
      </SegmentedControl>
      <BottomSheet.Root modal={false} disablePointerDismissal>
        <BottomSheet.Trigger render={<ActionButton variant="neutralWeak">이곳 이야기 보기</ActionButton>} />
        <BottomSheet.Content title={place.name}>
          <BottomSheet.Body>
            <Text as="p">{place.about}</Text>
          </BottomSheet.Body>
        </BottomSheet.Content>
      </BottomSheet.Root>
    </Card>
  );
}
