import { ActionButton, BottomSheet, List, ListItem } from "@mulbit/react";

const places = ["물안개 전망대", "초록 온실", "모래톱 산책로", "바람 언덕", "작은 등대", "갈대 습지", "돌다리 옛길", "별 보는 마당", "은빛 갯벌", "솔숲 쉼터", "달맞이 정자", "노을 부두"];

export default function SnapPoints() {
  return (
    <BottomSheet.Root snapPoints={[0.5, 1]}>
      <BottomSheet.Trigger render={<ActionButton variant="glass">산책로 12곳 보기</ActionButton>} />
      <BottomSheet.Content title="가까운 산책로" description="위로 끌면 더 많이 보여요.">
        <BottomSheet.Body>
          <List bleed>
            {places.map((place, i) => (
              <ListItem key={place} title={place} suffix={`${((i + 1) * 0.4).toFixed(1)}km`} />
            ))}
          </List>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <BottomSheet.Close render={<ActionButton size="large">지도에서 보기</ActionButton>} />
        </BottomSheet.Footer>
      </BottomSheet.Content>
    </BottomSheet.Root>
  );
}
