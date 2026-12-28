import { ActionButton, Card, List, ListItem, ToggleButton } from "@mulbit/react";

const Heart = ({ filled = false }) => (
  <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z" />
  </svg>
);

export default function Press() {
  return (
    <Card padding="none" style={{ width: "min(100%, 340px)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", height: 176, padding: 16, borderRadius: "24px 24px 0 0", background: 'url("./bg/reef.webp") center / cover' }}>
        <ActionButton variant="glass" size="small">
          사진 12장
        </ActionButton>
        <ToggleButton variant="glass" size="small" icon={<Heart />} pressedIcon={<Heart filled />} aria-label="가고 싶은 곳에 저장" />
      </div>
      <List style={{ padding: 4 }}>
        <ListItem title="물빛 수영장" description="오늘 밤 9시까지 열어요" onClick={() => {}} />
        <ListItem title="길 찾기" suffix="걸어서 8분" onClick={() => {}} />
      </List>
    </Card>
  );
}
