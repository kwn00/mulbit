import { ActionButton, Dialog, Text, VStack } from "@mulbit/react";

const rules = [
  ["물때를 먼저 확인해요", "바닷길은 하루에 두 번 잠겨요. 들어가기 전에 돌아올 시간부터 정해두면 서두르지 않아도 돼요."],
  ["밟지 않고 지나가요", "갯벌의 작은 구멍은 모두 누군가의 집이에요. 이미 난 발자국을 따라 걸으면 덜 무너져요."],
  ["가져가지 않아요", "조개껍데기도 소라게에게는 새 집이 돼요. 마음에 드는 것은 사진으로 남겨주세요."],
  ["밝은 불은 꺼요", "밤에 나온 새끼 거북은 가장 밝은 쪽을 바다로 알고 걸어가요. 손전등은 바닥을 향하게 들어요."],
  ["쓰레기는 되가져와요", "바람이 부는 날에는 모래에 묻어도 금세 드러나요. 작은 봉투를 하나 챙기면 넉넉해요."],
  ["함께 온 사람을 확인해요", "물이 들어오는 소리는 생각보다 조용해요. 십오 분마다 서로 어디 있는지 살펴주세요."],
  ["안개가 끼면 바로 나와요", "안개는 몇 분 만에 길을 가려요. 등대 소리가 나는 쪽이 뭍이에요."],
  ["장화는 한 치수 크게 신어요", "발이 빠졌을 때 장화만 두고 나올 수 있어야 해요. 매표소에서도 빌려드려요."],
  ["새들의 자리를 비워둬요", "붉은 깃발 안쪽은 새들이 쉬는 곳이에요. 멀리서 봐야 더 오래 볼 수 있어요."],
  ["도움이 필요하면 불러요", "길목마다 있는 노란 기둥의 버튼을 누르면 안내소와 바로 이어져요."],
];

export default function Long() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<ActionButton variant="glass">갯벌 이용 안내</ActionButton>} />
      <Dialog.Content title="갯벌 이용 안내" description="읽는 데 1분쯤 걸려요.">
        <Dialog.Body>
          <VStack gap="x5">
            {rules.map(([title, body]) => (
              <VStack key={title} gap="x1">
                <Text as="h3" weight="semibold">
                  {title}
                </Text>
                <Text as="p" tone="onGlassMuted">
                  {body}
                </Text>
              </VStack>
            ))}
          </VStack>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close render={<ActionButton>다 읽었어요</ActionButton>} />
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}
