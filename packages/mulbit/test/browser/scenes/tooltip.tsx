import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Menu } from "../../../src/components/menu/index.ts";
import { Tooltip, TooltipProvider } from "../../../src/components/tooltip/index.ts";
import { CheckIcon, MinusIcon, MoreIcon, PlusIcon } from "../../../src/icons.tsx";

/** `&open=all` shows them all at once. */
const open = new URLSearchParams(location.search).get("open") === "all" || undefined;

export default function Scene() {
  return (
    <TooltipProvider>
      <div style={{ padding: "64px 16px", display: "grid", gap: 72, justifyItems: "center" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 40 }}>
          <Tooltip content="새 메모" open={open}>
            <ActionButton variant="glass" icon={<PlusIcon />} aria-label="새 메모" />
          </Tooltip>
          <Tooltip content="빼기" side="bottom" open={open}>
            <ActionButton variant="glass" icon={<MinusIcon />} aria-label="빼기" />
          </Tooltip>
          <Tooltip content="모두 읽음으로 표시" open={open}>
            <ActionButton variant="glass" icon={<CheckIcon />} aria-label="모두 읽음" />
          </Tooltip>
        </div>
        <Tooltip content="이 기기에만 저장돼요. 다른 기기에서도 보려면 동기화를 켜주세요." open={open}>
          <ActionButton>긴 설명</ActionButton>
        </Tooltip>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "40px 160px" }}>
          <Tooltip content="왼쪽" side="inline-start" open={open}>
            <ActionButton variant="glass">왼쪽</ActionButton>
          </Tooltip>
          <Tooltip content="오른쪽" side="inline-end" open={open}>
            <ActionButton variant="glass">오른쪽</ActionButton>
          </Tooltip>
        </div>
        <Menu.Root>
          <Tooltip content="더 보기" align="start">
            <Menu.Trigger render={<ActionButton variant="glass" icon={<MoreIcon />} aria-label="더 보기" />} />
          </Tooltip>
          <Menu.Content>
            <Menu.Item>복제</Menu.Item>
          </Menu.Content>
        </Menu.Root>
      </div>
    </TooltipProvider>
  );
}
