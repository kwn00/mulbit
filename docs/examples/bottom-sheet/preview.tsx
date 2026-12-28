import { ActionButton, BottomSheet, List, ListItem } from "@mulbit/react";

export default function Preview() {
  return (
    <BottomSheet.Root>
      <BottomSheet.Trigger render={<ActionButton size="large">가까운 산책로 보기</ActionButton>} />
      <BottomSheet.Content title="가까운 산책로" description="지금 걷기 좋은 곳만 모았어요.">
        <BottomSheet.Body>
          <List bleed>
            <ListItem title="물안개 전망대" description="강을 따라 평평한 길" suffix="0.4km" />
            <ListItem title="초록 온실" description="비가 와도 괜찮아요" suffix="0.8km" />
            <ListItem title="모래톱 산책로" description="오후 네 시부터 물이 빠져요" suffix="1.2km" />
          </List>
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <BottomSheet.Close render={<ActionButton size="large">지도에서 보기</ActionButton>} />
        </BottomSheet.Footer>
      </BottomSheet.Content>
    </BottomSheet.Root>
  );
}
