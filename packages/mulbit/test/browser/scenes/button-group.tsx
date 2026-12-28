import { Toggle } from "@base-ui/react/toggle";
import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator } from "../../../src/components/button-group/index.ts";
import { ChevronLeftIcon, ChevronRightIcon, MinusIcon, MoreIcon, PlusIcon, SearchIcon } from "../../../src/icons.tsx";

const line = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const share = line("M12 15V4M8 7.500L12 4l4 3.500M6 12H5v8h14v-8h-1");
const trash = line("M5 7h14M10 7V4.500h4V7M7 7l1 13h8l1-13");
const row = { display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" } as const;

export default function Scene() {
  return (
    <div style={{ padding: 24, display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 }}>
      {(["large", "medium", "small"] as const).map((size) => (
        <div key={size} style={row} data-row={size}>
          <ButtonGroup aria-label="선택한 파일" size={size}>
            <ButtonGroupItem icon={share}>공유</ButtonGroupItem>
            <ButtonGroupItem>이름 바꾸기</ButtonGroupItem>
            <ButtonGroupSeparator />
            <ButtonGroupItem icon={trash}>삭제</ButtonGroupItem>
          </ButtonGroup>
          <ButtonGroup aria-label="이동" size={size} material="thin">
            <ButtonGroupItem icon={<ChevronLeftIcon />} aria-label="이전" />
            <ButtonGroupItem icon={<ChevronRightIcon />} aria-label="다음" disabled />
            <ButtonGroupSeparator />
            <ButtonGroupItem icon={<SearchIcon />} aria-label="검색" />
            <ButtonGroupItem icon={<MoreIcon />} aria-label="더 보기" />
          </ButtonGroup>
        </div>
      ))}
      <div style={row} data-row="vertical">
        <ButtonGroup orientation="vertical" aria-label="지도 크기" material="thin">
          <ButtonGroupItem icon={<PlusIcon />} aria-label="확대" />
          <ButtonGroupSeparator />
          <ButtonGroupItem icon={<MinusIcon />} aria-label="축소" />
        </ButtonGroup>
        <ButtonGroup orientation="vertical" aria-label="선택한 파일">
          <ButtonGroupItem icon={share}>공유</ButtonGroupItem>
          <ButtonGroupItem icon={line("M4 20h4L19 9l-4-4L4 16z")}>이름 바꾸기</ButtonGroupItem>
          <ButtonGroupSeparator />
          <ButtonGroupItem icon={trash}>삭제</ButtonGroupItem>
        </ButtonGroup>
        <ButtonGroup aria-label="글자 모양">
          <ButtonGroupItem render={<Toggle defaultPressed />} aria-label="굵게">
            <b>가</b>
          </ButtonGroupItem>
          <ButtonGroupItem render={<Toggle />} aria-label="기울임">
            <i>가</i>
          </ButtonGroupItem>
          <ButtonGroupItem render={<Toggle />} aria-label="밑줄">
            <u>가</u>
          </ButtonGroupItem>
        </ButtonGroup>
        <div style={{ width: 200 }}>
          <ButtonGroup aria-label="좁은 자리">
            <ButtonGroupItem>이름을 새로 바꾸기</ButtonGroupItem>
            <ButtonGroupSeparator />
            <ButtonGroupItem>다른 폴더로 옮기기</ButtonGroupItem>
          </ButtonGroup>
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, alignItems: "center", maxWidth: 260 }}>
        <span>지난여름 제주에서 함께 찍은 사진 마흔두 장</span>
        <ButtonGroup aria-label="사진">
          <ButtonGroupItem icon={share} aria-label="공유" />
          <ButtonGroupItem icon={<SearchIcon />} aria-label="검색" />
          <ButtonGroupItem icon={trash} aria-label="삭제" />
        </ButtonGroup>
      </div>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <span>지난여름 제주에서 함께 찍은 사진 마흔두 장</span>
        <div data-whole="">
          <ButtonGroup aria-label="앨범" size="small">
            <ButtonGroupItem>수정하기</ButtonGroupItem>
            <ButtonGroupItem>삭제하기</ButtonGroupItem>
          </ButtonGroup>
        </div>
      </div>
      <table style={{ width: "100%" }}>
        <tbody>
          <tr>
            <td>지난여름 제주에서 함께 찍은 사진 마흔두 장</td>
            <td data-whole="">
              <ButtonGroup aria-label="사진첩" size="small">
                <ButtonGroupItem>수정하기</ButtonGroupItem>
                <ButtonGroupItem>복사하기</ButtonGroupItem>
              </ButtonGroup>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
