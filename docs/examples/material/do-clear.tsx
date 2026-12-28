import { ActionButton } from "@mulbit/react";

const Play = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5l11.500 7L8 19z" />
  </svg>
);

export default function DoClear() {
  return (
    <div style={{ display: "grid", placeItems: "center", width: 240, height: 150, borderRadius: 20, background: 'url("./bg/reef-night.webp") center / cover' }}>
      <ActionButton variant="clear" size="large" icon={<Play />} aria-label="재생" />
    </div>
  );
}
