import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator, VStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Sizes() {
  return (
    <VStack gap="x5" align="center">
      {(["large", "medium", "small"] as const).map((size) => (
        <ButtonGroup key={size} size={size} aria-label={`${size} 크기의 파일 도구`}>
          <ButtonGroupItem icon={icon("M12 15V4M8 7.5L12 4l4 3.5M6 12H5v8h14v-8h-1")}>공유</ButtonGroupItem>
          <ButtonGroupItem>이름 바꾸기</ButtonGroupItem>
          <ButtonGroupSeparator />
          <ButtonGroupItem icon={icon("M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13")} aria-label="삭제" />
        </ButtonGroup>
      ))}
    </VStack>
  );
}
