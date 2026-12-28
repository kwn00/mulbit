import { useSyncExternalStore } from "react";
import { ActionButton, BottomSheet, Dialog, RadioGroup, RadioGroupItem } from "@mulbit/react";

const query = "(min-width: 640px)";
function watch(listener: () => void) {
  const media = matchMedia(query);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export default function Responsive() {
  const wide = useSyncExternalStore(watch, () => matchMedia(query).matches, () => true);
  const Pane = wide ? Dialog : BottomSheet;

  return (
    <Pane.Root>
      <Pane.Trigger render={<ActionButton variant="glass">받을 시간 고르기</ActionButton>} />
      <Pane.Content title="언제 받을까요?" description="고른 시간에서 한 시간 안에 도착해요.">
        <Pane.Body>
          <RadioGroup aria-label="받을 시간" defaultValue="evening">
            <RadioGroupItem value="morning" label="아침 8시" />
            <RadioGroupItem value="noon" label="낮 12시" />
            <RadioGroupItem value="evening" label="저녁 7시" />
          </RadioGroup>
        </Pane.Body>
        <Pane.Footer>
          <Pane.Close render={<ActionButton size="large">이 시간에 받기</ActionButton>} />
        </Pane.Footer>
      </Pane.Content>
    </Pane.Root>
  );
}
