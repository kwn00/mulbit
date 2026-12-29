import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator, Toolbar, ToolbarButton, ToolbarSpacer } from "../../../src/components/button-group/index.ts";
import * as Menu from "../../../src/components/menu/namespace.ts";
import { NotificationBadge } from "../../../src/components/notification-badge/index.ts";
import { CheckIcon, MoreIcon, PlusIcon } from "../../../src/icons.tsx";

const line = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const undo = line("M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3");
const redo = line("M16 5l4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3");
const heart = line("M12 20S4 15 4 9.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15 12 20 12 20z");
const share = line("M12 15V4M8 7.500L12 4l4 3.500M6 11H5v9h14v-9h-1");
const back = line("M14.500 5l-7 7 7 7");

const edit = (
  <ButtonGroup aria-label="고치기">
    <ButtonGroupItem icon={undo} aria-label="되돌리기" />
    <ButtonGroupItem icon={redo} aria-label="다시 하기" />
    <ButtonGroupItem icon={heart} aria-label="좋아요" />
  </ButtonGroup>
);
const send = (
  <ButtonGroup aria-label="보내기">
    <ButtonGroupItem icon={share} aria-label="공유" />
    <ButtonGroupItem icon={<PlusIcon />} aria-label="모으기" />
    <ButtonGroupItem icon={<MoreIcon />} aria-label="더 보기" />
  </ButtonGroup>
);

const more = (
  <Menu.Root>
    <Menu.Trigger render={<ButtonGroupItem icon={<MoreIcon />} aria-label="더 보기" />} />
    <Menu.Content>
      <Menu.Item>폴더 옮기기</Menu.Item>
      <Menu.Item>복사본 만들기</Menu.Item>
    </Menu.Content>
  </Menu.Root>
);

/** Panes side by side in one row, and what stands alone. The last rows are more than a phone has room for. */
export default function Scene() {
  return (
    <div style={{ display: "grid", gap: 24, padding: 20, maxWidth: 390 }}>
      <Toolbar aria-label="편집">
        <ButtonGroup aria-label="되돌리기">
          <ButtonGroupItem icon={undo} aria-label="되돌리기" />
          <ButtonGroupItem icon={redo} aria-label="다시 하기" />
        </ButtonGroup>
        <ToolbarSpacer />
        <ToolbarButton variant="brandSolid" icon={<CheckIcon />} aria-label="완료" />
      </Toolbar>
      <Toolbar aria-label="글">
        <ToolbarButton icon={back} aria-label="뒤로" />
        <ToolbarSpacer />
        <ButtonGroup aria-label="이 글">
          <ButtonGroupItem icon={heart} aria-label="좋아요" />
          <ButtonGroupItem icon={share} aria-label="공유" />
          <ButtonGroupItem icon={<MoreIcon />} aria-label="더 보기" />
        </ButtonGroup>
        <ToolbarButton>선택</ToolbarButton>
      </Toolbar>
      {/* As much as there may be in one row. On a phone, and with large letters, it has to give way. */}
      <Toolbar aria-label="묶음 둘">
        {edit}
        <ToolbarSpacer />
        {send}
        <ToolbarButton>선택하기</ToolbarButton>
      </Toolbar>
      <Toolbar aria-label="네 조각">
        <ToolbarButton icon={back} aria-label="뒤로" />
        <ToolbarSpacer />
        {edit}
        {send}
        <ToolbarButton variant="brandSolid" icon={<CheckIcon />} aria-label="완료" />
      </Toolbar>
      <Toolbar aria-label="목록" size="large">
        <ButtonGroup aria-label="하나">
          <ButtonGroupItem icon={share} aria-label="공유" />
        </ButtonGroup>
        <ToolbarSpacer />
        <ToolbarButton icon={<PlusIcon />} aria-label="새로 만들기" />
      </Toolbar>
      <Toolbar aria-label="지도" orientation="vertical" style={{ justifySelf: "end" }}>
        <ButtonGroup aria-label="크기">
          <ButtonGroupItem icon={<PlusIcon />} aria-label="확대" />
          <ButtonGroupItem icon={line("M5 12h14")} aria-label="축소" />
        </ButtonGroup>
        <ToolbarButton icon={heart} aria-label="저장" />
      </Toolbar>
      <Toolbar aria-label="말 둘">
        <ToolbarButton>취소</ToolbarButton>
        <ToolbarSpacer />
        {edit}
        {send}
        <ToolbarButton>완료</ToolbarButton>
      </Toolbar>
      <Toolbar aria-label="여섯">
        <ToolbarButton>취소</ToolbarButton>
        <ToolbarSpacer />
        <ButtonGroup aria-label="모두">
          <ButtonGroupItem icon={undo} aria-label="되돌리기" />
          <ButtonGroupItem icon={redo} aria-label="다시 하기" />
          <ButtonGroupSeparator />
          <ButtonGroupItem icon={heart} aria-label="좋아요" />
          <ButtonGroupItem icon={share} aria-label="공유" />
          <ButtonGroupItem icon={<PlusIcon />} aria-label="모으기" />
          {more}
        </ButtonGroup>
        <ToolbarButton variant="brandSolid">완료</ToolbarButton>
      </Toolbar>
      <Toolbar aria-label="말과 그림">
        <ButtonGroup aria-label="고른 것">
          <ButtonGroupItem icon={share}>공유</ButtonGroupItem>
          <ButtonGroupItem>복사</ButtonGroupItem>
          <ButtonGroupItem>옮기기</ButtonGroupItem>
        </ButtonGroup>
        <ToolbarSpacer />
        <ButtonGroup aria-label="되돌리기">
          <ButtonGroupItem icon={undo} aria-label="되돌리기" />
          <ButtonGroupItem icon={redo} aria-label="다시 하기" />
        </ButtonGroup>
        <ToolbarButton>완료</ToolbarButton>
      </Toolbar>
      {/* A component of the page that draws an element around its items. */}
      <Toolbar aria-label="감싼 묶음">
        <ToolbarButton>취소</ToolbarButton>
        <ButtonGroup aria-label="감싼 것">
          <div style={{ display: "flex", gap: 2 }}>
            <ButtonGroupItem icon={undo} aria-label="되돌리기" />
            <ButtonGroupItem icon={redo} aria-label="다시 하기" />
            <ButtonGroupItem icon={heart} aria-label="좋아요" />
          </div>
        </ButtonGroup>
        {send}
        <ToolbarSpacer />
        <ToolbarButton>완료</ToolbarButton>
      </Toolbar>
      <Toolbar aria-label="알림">
        <ButtonGroup aria-label="소식">
          <ButtonGroupItem icon={share} aria-label="공유" />
          <NotificationBadge count={12}>
            <ButtonGroupItem icon={heart} aria-label="좋아요, 새로 12개" />
          </NotificationBadge>
        </ButtonGroup>
      </Toolbar>
      {/* What Base UI puts beside the button of an open menu, and what is hidden, is no item. */}
      <Toolbar aria-label="여는 것">
        <ButtonGroup aria-label="메뉴 하나">{more}</ButtonGroup>
        <ButtonGroup aria-label="메뉴와 배지">
          {more}
          <NotificationBadge count={3}>
            <ButtonGroupItem icon={heart} aria-label="좋아요, 새로 3개" />
          </NotificationBadge>
        </ButtonGroup>
        <ButtonGroup aria-label="파일">
          <ButtonGroupItem icon={share} aria-label="올리기" />
          <input type="file" hidden />
        </ButtonGroup>
      </Toolbar>
      <div>
        <ButtonGroup aria-label="막대 밖의 메뉴">{more}</ButtonGroup>
      </div>
      {/* Here nothing else is left to give way. */}
      <Toolbar aria-label="긴 말">
        <ToolbarButton>취소</ToolbarButton>
        <ToolbarSpacer />
        {edit}
        <ToolbarButton prefixIcon={<PlusIcon />}>새 여행 기록 만들어 공유하기</ToolbarButton>
      </Toolbar>
    </div>
  );
}
