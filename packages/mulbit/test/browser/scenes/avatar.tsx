import { Avatar, AvatarGroup } from "../../../src/components/avatar/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { HStack, VStack } from "../../../src/components/stack/index.ts";
import { CheckCircleIcon } from "../../../src/icons.tsx";

const sizes = ["xsmall", "small", "medium", "large", "xlarge"] as const;
const online = <span role="img" aria-label="접속 중" style={{ background: "var(--mulbit-color-bg-positive-solid)" }} />;
const verified = <CheckCircleIcon style={{ color: "var(--mulbit-color-fg-brand)" }} />;
const people = ["leaf", "reef", "dawn", "mist", "dusk", "reef-night"];

function All() {
  return (
    <VStack gap="x4">
      {(["circle", "squircle"] as const).map((shape) => (
        <VStack key={shape} gap="x4">
          <HStack wrap gap="x4">
            {sizes.map((size) => (
              <Avatar key={size} size={size} shape={shape} src="/leaf.webp" alt="이서연" badge={online} />
            ))}
            {sizes.slice(1).map((size) => (
              <Avatar key={size} size={size} shape={shape} src="/reef.webp" alt="물빛 산책" />
            ))}
          </HStack>
          <HStack wrap gap="x4">
            {sizes.map((size) => (
              <Avatar key={size} size={size} shape={shape} badge={verified} />
            ))}
            {sizes.map((size) => (
              <Avatar key={size} size={size} shape={shape} alt="이서연" fallback={size === "xsmall" ? "서" : "서연"} />
            ))}
          </HStack>
        </VStack>
      ))}
      <HStack gap="x5" wrap>
        {sizes.map((size) => (
          <AvatarGroup key={size} size={size} max={3} total={size === "large" ? 128 : undefined} aria-label="참여자">
            {people.map((name, at) => (
              <Avatar key={name} src={at === 1 ? undefined : `/${name}.webp`} alt={name} fallback="하" />
            ))}
          </AvatarGroup>
        ))}
      </HStack>
    </VStack>
  );
}

export default function Scene() {
  return (
    <VStack gap="x5" align="start" style={{ padding: 16 }}>
      <VStack style={{ padding: 16, borderRadius: 24, background: "var(--mulbit-color-bg-layer-default)" }}>
        <All />
      </VStack>
      <GlassSurface style={{ padding: 16 }}>
        <All />
      </GlassSurface>
      <HStack wrap gap="x4">
        <Avatar src="/missing.webp" alt="사진이 없는 사람" size="large" fallback="김" />
        <Avatar render={<button />} src="/leaf.webp" alt="이서연" size="large" badge={online} />
        <AvatarGroup size="large" max={4} aria-label="참여자 6명">
          {people.map((name) => (
            <Avatar key={name} src={`/${name}.webp`} alt={name} />
          ))}
        </AvatarGroup>
      </HStack>
    </VStack>
  );
}
