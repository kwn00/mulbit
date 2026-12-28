import { GlassSurface, HStack, Icon } from "@mulbit/react";

const paths = [
  "M3 8c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M3 13c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0M3 18c2.2-2 3.8-2 6 0s3.8 2 6 0 3.8-2 6 0",
  "M12 3.5c3.6 4 6 6.9 6 10a6 6 0 0 1-12 0c0-3.1 2.4-6 6-10z",
  "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z",
];

export default function Thumbnail() {
  return (
    <GlassSurface style={{ padding: 20 }}>
      <HStack gap="x5">
        {paths.map((d) => (
          <Icon key={d} size="large">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={d} />
            </svg>
          </Icon>
        ))}
      </HStack>
    </GlassSurface>
  );
}
