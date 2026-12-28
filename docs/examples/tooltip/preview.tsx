import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator, Tooltip } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Bold = icon("M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z");
const Italic = icon("M14.500 5l-5 14M10.500 5h7M6.500 19h7");
const Underline = icon("M7 4.500v6a5 5 0 0 0 10 0v-6M6 20h12");
const Link = icon("M10 14a4 4 0 0 0 5.700 0l3.600-3.600a4 4 0 0 0-5.700-5.700L12.500 5.800M14 10a4 4 0 0 0-5.700 0l-3.600 3.600a4 4 0 0 0 5.700 5.700l1.100-1.100");

export default function Preview() {
  return (
    <ButtonGroup aria-label="글자 꾸미기">
      <Tooltip content="굵게 ⌘B">
        <ButtonGroupItem icon={Bold} aria-label="굵게" />
      </Tooltip>
      <Tooltip content="기울임 ⌘I">
        <ButtonGroupItem icon={Italic} aria-label="기울임" />
      </Tooltip>
      <Tooltip content="밑줄 ⌘U">
        <ButtonGroupItem icon={Underline} aria-label="밑줄" />
      </Tooltip>
      <ButtonGroupSeparator />
      <Tooltip content="링크 넣기 ⌘K">
        <ButtonGroupItem icon={Link} aria-label="링크 넣기" />
      </Tooltip>
    </ButtonGroup>
  );
}
