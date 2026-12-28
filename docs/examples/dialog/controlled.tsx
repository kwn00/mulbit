import { useState } from "react";
import { Dialog, List, ListItem, Text } from "@mulbit/react";

const places = [
  { name: "물안개 전망대", distance: "0.4km", about: "해 뜨기 직전에 안개가 가장 짙어요. 난간 끝에서는 강이 굽어 도는 모습까지 보여요." },
  { name: "초록 온실", distance: "0.8km", about: "한겨울에도 따뜻해서 천천히 쉬었다 가기 좋아요. 월요일에는 문을 닫아요." },
  { name: "모래톱 산책로", distance: "1.2km", about: "물이 빠지면 길이 두 배로 넓어져요. 신발이 젖을 수 있으니 여벌 양말을 챙겨요." },
];

export default function Controlled() {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState(places[0]!);

  return (
    <>
      <List variant="inset" style={{ width: "min(100%, 360px)" }}>
        {places.map((each) => (
          <ListItem
            key={each.name}
            title={each.name}
            suffix={each.distance}
            onClick={() => {
              setPlace(each);
              setOpen(true);
            }}
          />
        ))}
      </List>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Content title={place.name} description={`여기서 ${place.distance}`}>
          <Dialog.Body>
            <Text as="p">{place.about}</Text>
          </Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
}
