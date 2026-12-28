import { ButtonGroup, ButtonGroupItem, ButtonGroupSeparator, VStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Materials() {
  return (
    <VStack gap="x5" align="center">
      {(["regular", "thin"] as const).map((material) => (
        <ButtonGroup key={material} material={material} size="large" aria-label={`${material} 유리의 사진 도구`}>
          <ButtonGroupItem>{material}</ButtonGroupItem>
          <ButtonGroupSeparator />
          <ButtonGroupItem icon={icon("M7 3v14h14M3 7h14v14")} aria-label="자르기" />
          <ButtonGroupItem icon={icon("M19.5 12a7.5 7.5 0 1 1-2.5-5.6L19.5 9M19.5 4v5h-5")} aria-label="돌리기" />
        </ButtonGroup>
      ))}
    </VStack>
  );
}
