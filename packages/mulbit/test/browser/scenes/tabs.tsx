import { NotificationBadge } from "../../../src/components/notification-badge/index.ts";
import { Tabs, type TabsListProps } from "../../../src/components/tabs/index.ts";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const HOME = "M4 11l8-6.500 8 6.500v8.500h-5.500V14h-5v5.500H4z";
const CHAT = "M4 5h16v11.500H11L6.500 20v-3.500H4z";
const USER = "M12 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM5 19.500c.5-3 3.300-4.500 7-4.500s6.500 1.500 7 4.500";

const few = ["소식", "후기", "가격"];
const many = ["전체", "디지털기기", "생활가전", "가구와 인테리어", "생활과 주방", "유아동", "여성 의류", "스포츠와 레저", "취미와 게임"];

function Example({ words, open = words[1], panel, ...list }: TabsListProps & { words: string[]; open?: string; panel?: boolean }) {
  return (
    <Tabs.Root defaultValue={open}>
      <Tabs.List aria-label="분류" {...list}>
        {words.map((word) => (
          <Tabs.Trigger key={word} value={word} disabled={word === "가격"}>
            {word}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {panel &&
        words.map((word) => (
          <Tabs.Content key={word} value={word}>
            <p style={{ margin: "16px 0 0" }}>{word}의 내용이 이곳에 보여요.</p>
          </Tabs.Content>
        ))}
    </Tabs.Root>
  );
}

const Icons = (props: TabsListProps) => (
  <Tabs.Root defaultValue="chat">
    <Tabs.List aria-label="메뉴" {...props}>
      <Tabs.Trigger value="home" icon={<Icon d={HOME} />}>
        홈
      </Tabs.Trigger>
      <Tabs.Trigger value="chat" icon={<Icon d={CHAT} />} badge={<NotificationBadge count={12} />}>
        대화
      </Tabs.Trigger>
      <Tabs.Trigger value="me" icon={<Icon d={USER} />} badge={<NotificationBadge />}>
        내 정보
      </Tabs.Trigger>
    </Tabs.List>
  </Tabs.Root>
);

export default function Scene() {
  return (
    <div style={{ padding: "24px 16px", display: "grid", gap: 20, gridTemplateColumns: "minmax(0, 480px)" }}>
      <div style={{ background: "var(--mulbit-color-bg-layer-default)", padding: 20, borderRadius: 24, display: "grid", gap: 20, gridTemplateColumns: "minmax(0, 1fr)" }}>
        <Example words={few} panel />
        <Example words={few} size="small" fullWidth />
        <Example words={many} />
        <Icons />
      </div>
      <Example words={few} variant="pill" />
      <Example words={few} variant="pill" size="small" />
      <Example words={many} variant="pill" open="생활과 주방" />
      <Icons variant="pill" />
      <Icons variant="pill" fullWidth />
    </div>
  );
}
