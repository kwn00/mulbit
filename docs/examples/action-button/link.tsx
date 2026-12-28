import { ActionButton } from "@mulbit/react";

export default function Link() {
  return (
    <ActionButton variant="glass" render={<a href="#installation" />}>
      설치 방법 보기
    </ActionButton>
  );
}
