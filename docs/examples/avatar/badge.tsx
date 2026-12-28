import { Avatar, Card, HStack } from "@mulbit/react";

const online = <span role="img" aria-label="접속 중" style={{ background: "var(--mulbit-color-bg-positive-solid)" }} />;
const verified = (
  <svg viewBox="0 0 24 24" role="img" aria-label="확인된 계정" fill="currentColor" style={{ color: "var(--mulbit-color-fg-brand)" }}>
    <path fillRule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM10.7 16.2l-3.6-3.6 1.3-1.3 2.3 2.3 5-5L17 9.9z" />
  </svg>
);

export default function Badge() {
  return (
    <Card padding="large">
      <HStack gap="x5">
        <Avatar size="medium" src="./bg/leaf.webp" alt="나무" badge={online} />
        <Avatar size="large" src="./bg/dawn.webp" alt="이서연" badge={online} />
        <Avatar size="large" shape="squircle" src="./bg/mist.webp" alt="찻집 물안개" badge={verified} />
      </HStack>
    </Card>
  );
}
