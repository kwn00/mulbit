import { ButtonGroup, ButtonGroupItem } from "@mulbit/react";

export default function DoRelated() {
  return (
    <ButtonGroup aria-label="사진 고치기">
      <ButtonGroupItem>자르기</ButtonGroupItem>
      <ButtonGroupItem>돌리기</ButtonGroupItem>
      <ButtonGroupItem>보정</ButtonGroupItem>
    </ButtonGroup>
  );
}
