import { GlassSurface, HStack, NotificationBadge } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Thumbnail() {
  return (
    <GlassSurface style={{ padding: "18px 26px" }}>
      <HStack gap="x7">
        <NotificationBadge count={3}>{icon("M6 10a6 6 0 1 1 12 0c0 4 1.5 5.5 2.5 6.5h-17C4.5 15.5 6 14 6 10zM10 20a2.2 2.2 0 0 0 4 0")}</NotificationBadge>
        <NotificationBadge>{icon("M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4.5 7.5L12 13l7.5-5.5")}</NotificationBadge>
      </HStack>
    </GlassSurface>
  );
}
