import { ButtonGroup, ButtonGroupItem } from "@mulbit/react";

export default function DontUnrelated() {
  return (
    <ButtonGroup aria-label="여러 가지">
      <ButtonGroupItem>자르기</ButtonGroupItem>
      <ButtonGroupItem>앱 설정</ButtonGroupItem>
      <ButtonGroupItem>로그아웃</ButtonGroupItem>
    </ButtonGroup>
  );
}
