import { ActionButton, Card, CardHeader, CardMedia, Dialog, Text } from "@mulbit/react";

interface Room {
  name: string;
  size: string;
  picture: string;
  about: string;
}
const rooms: Room[] = [
  { name: "물안개 방", size: "두 사람, 침대 하나", picture: "mist", about: "창을 열면 강이 바로 보여요. 해 뜰 무렵에는 안개가 난간까지 올라와요." },
  { name: "노을 방", size: "세 사람, 침대 둘", picture: "dusk", about: "서쪽으로 큰 창이 나 있어요. 저녁 일곱 시쯤이면 벽까지 붉게 물들어요." },
];

// 컴포넌트 밖에서 한 번만 만듭니다.
const roomDialog = Dialog.createHandle<Room>();

export default function Handle() {
  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 16, width: "min(100%, 520px)" }}>
        {rooms.map((room) => (
          <Card key={room.name}>
            <CardMedia ratio={2}>
              <img src={`./bg/${room.picture}.webp`} alt="" />
            </CardMedia>
            <CardHeader
              title={room.name}
              description={room.size}
              trailing={
                <Dialog.Trigger
                  handle={roomDialog}
                  payload={room}
                  render={
                    <ActionButton variant="neutralWeak" size="small" aria-label={`${room.name} 자세히`}>
                      자세히
                    </ActionButton>
                  }
                />
              }
            />
          </Card>
        ))}
      </div>
      <Dialog.Root handle={roomDialog}>
        {({ payload: room }) =>
          room && (
            <Dialog.Content size="small" title={room.name} description={room.size}>
              <Dialog.Body>
                <Text as="p">{room.about}</Text>
              </Dialog.Body>
            </Dialog.Content>
          )
        }
      </Dialog.Root>
    </>
  );
}
