import { useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Dialog } from "../../../src/components/dialog/index.ts";
import { SegmentedControl, SegmentedControlItem } from "../../../src/components/segmented-control/index.ts";
import { Switch } from "../../../src/components/switch/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";
import { SearchIcon } from "../../../src/icons.tsx";

export default function Scene() {
  const [open, setOpen] = useState(!location.search.includes("closed"));
  return (
    <div style={{ padding: 24, display: "grid", gap: 16, justifyItems: "start", maxWidth: 420 }}>
      <SegmentedControl defaultValue="week" aria-label="기간" variant="glass">
        <SegmentedControlItem value="day">일간</SegmentedControlItem>
        <SegmentedControlItem value="week">주간</SegmentedControlItem>
        <SegmentedControlItem value="month">월간</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl defaultValue="day" aria-label="기간" size="small">
        <SegmentedControlItem value="day">일간</SegmentedControlItem>
        <SegmentedControlItem value="week">주간</SegmentedControlItem>
      </SegmentedControl>
      <Switch defaultChecked label="알림 받기" description="새 글이 올라오면 알려드려요" />
      <Switch label="자동 재생" size="small" />
      <Switch disabled defaultChecked label="사용할 수 없음" />
      <TextField variant="glass" shape="pill" prefixIcon={<SearchIcon />} placeholder="장소 검색" clearable aria-label="검색" />
      <TextField label="이름" description="실명을 적어주세요" required defaultValue="물빛" maxCount={10} />
      <TextField label="전화번호" errorMessage="숫자만 적어주세요" defaultValue="공일공" />
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger render={<ActionButton variant="glass">열기</ActionButton>} />
        <Dialog.Content title="변경한 내용을 저장할까요?" description="저장하지 않으면 지금까지 바꾼 내용이 사라져요.">
          <Dialog.Body>
            <TextField label="제목" placeholder="제목을 적어주세요" />
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close render={<ActionButton variant="neutralWeak">저장 안 함</ActionButton>} />
            <Dialog.Close render={<ActionButton>저장</ActionButton>} />
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  );
}
