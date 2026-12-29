import { type CSSProperties, useEffect, useRef, useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Avatar, AvatarGroup } from "../../../src/components/avatar/index.ts";
import { Badge } from "../../../src/components/badge/index.ts";
import { BottomNavigation } from "../../../src/components/bottom-navigation/index.ts";
import { Card, CardHeader } from "../../../src/components/card/index.ts";
import { Chip } from "../../../src/components/chip/index.ts";
import { List, ListHeader, ListItem } from "../../../src/components/list/index.ts";
import { NotificationBadge } from "../../../src/components/notification-badge/index.ts";
import { SelectField } from "../../../src/components/select/index.ts";
import { Sidebar } from "../../../src/components/sidebar/index.ts";
import { HStack, VStack } from "../../../src/components/stack/index.ts";
import { Switch } from "../../../src/components/switch/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";
import { TopNavigation } from "../../../src/components/top-navigation/index.ts";
import { ChevronRightIcon, MoreIcon, SidebarIcon } from "../../../src/icons.tsx";

const query = new URLSearchParams(location.search);
const icon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M4 5h16v11.500h-8.500L7 20.500v-4H4z" />
  </svg>
);
const mail = "minseo.kim.photography@example.com";
const page = { padding: 16, background: "var(--mulbit-color-bg-layer-default)" };

/** What lies in rows, for a narrow phone and for large letters. */
function Rows() {
  const face = <Avatar fallback="서연" />;
  const know = "함께 아는 친구 3명";
  const change = <ActionButton size="small" variant="neutralWeak">변경</ActionButton>;
  return (
    <VStack gap="x5" style={page}>
      <NotificationBadge count={3} data-in-column="">
        <ActionButton variant="neutralWeak" icon={icon} aria-label="알림, 새 알림 3개" />
      </NotificationBadge>
      <div>
        <ListHeader id="requests" suffix="기기 두 대">
          {mail}
        </ListHeader>
        <List variant="inset" aria-labelledby="requests">
          <ListItem title="보이지 않는 줄" href="#hidden" hidden />
          <ListItem id="long" prefix={face} title="이서연" description={know} suffix={<><ActionButton size="small">받아들이기</ActionButton><ActionButton size="small" variant="neutralWeak">지우기</ActionButton></>} />
          <ListItem id="switch" title="밀물 알림 받기" description="물때 한 시간 전에 알려드려요" suffix={<Switch aria-label="밀물 알림 받기" />} />
          <ListItem id="more" prefix={face} title="안개 호수의 아침" description="사진 48장" suffix={<ActionButton size="small" variant="ghost" icon={<MoreIcon />} aria-label="더 보기" />} />
          <ListItem id="value" title="알림 소리" suffix={<>켬 <ChevronRightIcon /></>} />
          <ListItem id="text-button" title="이메일" suffix={<>{mail}{change}</>} />
          <ListItem id="link" title="메일" suffix={<a href={`mailto:${mail}`}>{mail}</a>} />
          <ListItem id="select-button" title="반복" suffix={<><SelectField aria-label="반복" options={[{ value: "week", label: "평일에만 받아요" }]} defaultValue="week" />{change}</>} />
        </List>
      </div>
      <HStack gap="x3" wrap>
        {(["xsmall", "small", "medium", "large", "xlarge"] as const).map((size) => (
          <Avatar key={size} size={size} alt="김하늘" fallback="하늘" />
        ))}
        {(["xsmall", "medium", "xlarge"] as const).map((size) => (
          <AvatarGroup key={size} size={size} max={2} aria-label="참여자 9명" total={9}>
            <Avatar alt="김하늘" fallback="하늘" />
            <Avatar alt="이서연" fallback="서연" />
          </AvatarGroup>
        ))}
        <Avatar alt="김하늘" fallback="하늘" style={{ width: 96, height: 96, fontSize: 40 }} />
        <AvatarGroup max={1} aria-label="참여자 2명" total={2} style={{ fontSize: 20 }}>
          <Avatar alt="김하늘" fallback="하" style={{ fontSize: 20 }} />
        </AvatarGroup>
      </HStack>
      {[<Badge tone="warning">결제가 아직 확인되지 않았어요</Badge>, <Badge tone="warning">입금 전</Badge>, <><ActionButton size="small">신청</ActionButton><ActionButton size="small" variant="neutralWeak">담기</ActionButton></>].map((trailing, at) => (
        <Card key={at}>
          <CardHeader title="해 질 녘 바다 산책" description="두 시간쯤 천천히 걸어요." trailing={trailing} />
        </Card>
      ))}
      {/* Beside each other on a phone of 390px, of 320px, and with a title that is one long word. */}
      {([[171, "1번", <Badge>배송 준비 중</Badge>], [288, "모임", <Badge>참가 신청을 받고 있어요</Badge>], [288, "주문 24", <><Badge>배송 준비 중</Badge><ActionButton size="small">배송 조회</ActionButton></>], [288, mail, <Badge>확인 필요</Badge>]] as const).map(([width, title, trailing]) => (
        <Card key={title} data-short="" style={{ width }}>
          <CardHeader title={title} trailing={trailing} />
        </Card>
      ))}
      <div data-hidden="">
        <ActionButton hidden>지우기</ActionButton>
        <Chip hidden>물가</Chip>
        <Switch hidden aria-label="밀물 알림" />
        <Card hidden style={{ display: "grid" }}>카드</Card>
        <HStack hidden>줄</HStack>
        <TextField hidden label="이름" description="두 글자가 넘게 적어요" />
      </div>
    </VStack>
  );
}

/**
 * Something under a bar at rest that is dark only in the middle (`tree`), bright only there (`house`), or dark only where a
 * short title is (`corner`), or cards on a white page.
 */
function Bar() {
  const kind = query.get("under") ?? "house";
  const [side, middle] = kind === "tree" ? ["#f4f1ea", "#14181f"] : ["#14181f", "#f4f1ea"];
  const align = query.get("align") === "start" ? "start" : "center";
  const [from, to] = kind === "corner" ? [30, 101] : align === "start" ? [15, 60] : [33, 67];
  const [first, next] = kind === "corner" ? ["방", "바다가 보이는 넓은 창가 방"] : ["밤바다 여관"];
  const [title, setTitle] = useState<string | undefined>(first);
  return (
    <div style={{ background: "#fff" }}>
      <TopNavigation.Root
        align={align}
        title={title}
        subtitle={query.has("subtitle") ? "방 두 개 남음" : undefined}
        style={{ marginBottom: -60 }}
        leading={<TopNavigation.BackButton onClick={() => setTitle((now) => (now === first ? next : first))} />}
      />
      {kind === "cards" ? (
        <div style={{ paddingTop: 90, display: "grid", gap: 40, justifyItems: "center" }}>
          {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ width: 170, height: 170, background: i % 2 ? "#14181f" : "#e8edf2" }} />)}
        </div>
      ) : (
        <div style={{ height: 420, background: `linear-gradient(90deg, ${side} ${from - 1}%, ${middle} ${from}% ${to}%, ${side} ${to + 1}%)` }} />
      )}
      <div style={{ height: 1200 }} />
    </div>
  );
}

const names = { home: "홈", map: "지도", me: "나" } as Record<string, string>;
/** A screen that scrolls by itself. It may take its time to come, and then the bar is not drawn again. */
function Screen({ name, box, late }: { name: string; box: React.RefObject<HTMLDivElement | null>; late: boolean }) {
  const [there, setThere] = useState(!late);
  useEffect(() => {
    const timer = setTimeout(() => setThere(true), 300);
    return () => clearTimeout(timer);
  }, []);
  if (!there) return <p>불러오는 중</p>;
  return (
    <div ref={box} tabIndex={0} data-screen={name} style={{ boxSizing: "border-box", height: "100%", overflowY: "auto", padding: "16px 16px 120px" }}>
      {Array.from({ length: 40 }, (_, i) => <p key={i}>{names[name]} {i + 1}. 물안개가 걷히는 아침, 나루에 배가 들어와요.</p>)}
    </div>
  );
}
function Dock() {
  const [screen, setScreen] = useState("home");
  const box = useRef<HTMLDivElement>(null);
  return (
    <div style={{ ...page, padding: 0, height: "100dvh", overflow: "hidden" }}>
      <Screen key={screen} name={screen} box={box} late={query.has("late")} />
      <BottomNavigation.Root aria-label="주요 화면" value={screen} onValueChange={setScreen} scroller={box} minimizeOnScroll>
        {Object.entries(names).map(([value, name], at) => (
          <BottomNavigation.Item key={value} value={value} icon={icon} badge={at ? <NotificationBadge count={at === 1 ? 128 : 3} /> : undefined}>
            {name}
          </BottomNavigation.Item>
        ))}
      </BottomNavigation.Root>
    </div>
  );
}

const folders = ["폴더", "Shared with me and my team", "엄마와 함께 보는 아주 오래된 사진들 모음"];
/** `&side=end`, `&variant=docked`, `&rail=1`. The page that is shown is in the address. */
function Drawer() {
  const [at, setAt] = useState(location.hash.slice(1) || "home");
  useEffect(() => {
    const on = () => setAt(location.hash.slice(1) || "home");
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  const side = query.get("side") === "end" ? "end" : "start";
  const rail = query.has("rail");
  return (
    <Sidebar.Root value={at} side={side} variant={query.get("variant") === "docked" ? "docked" : "floating"} style={(rail ? { "--mulbit-sidebar-width": "64px" } : {}) as CSSProperties}>
      <Sidebar.Content aria-label="메모">
        {!rail && (
          <Sidebar.Header title="메모">
            <Sidebar.Trigger />
          </Sidebar.Header>
        )}
        <Sidebar.Body>
          <Sidebar.Group>
            {["home", "orders"].map((name, i) => (
              <Sidebar.Item key={name} value={name} icon={icon} aria-label={rail ? `${name}, 새 소식` : undefined} suffix={rail ? <NotificationBadge count={i ? 128 : 3} /> : undefined} render={<a href={`#${name}`} />}>
                {rail ? undefined : name}
              </Sidebar.Item>
            ))}
          </Sidebar.Group>
          {!rail && (
            <>
              <Sidebar.Group label={<>앨범<ActionButton size="small" variant="ghost" icon={icon} aria-label="새 앨범" /></>}>
                <Sidebar.Item value="album">바다</Sidebar.Item>
              </Sidebar.Group>
              <Sidebar.Group collapsible label={<><span>태그</span><span>12</span></>}>
                <Sidebar.Item value="tag">여름</Sidebar.Item>
              </Sidebar.Group>
            </>
          )}
          {!rail &&
            folders.map((name) => (
              <Sidebar.Group key={name} label={name} collapsible>
                <Sidebar.Item value={name}>{name}</Sidebar.Item>
              </Sidebar.Group>
            ))}
        </Sidebar.Body>
      </Sidebar.Content>
      <main style={{ [side === "start" ? "paddingInlineStart" : "paddingInlineEnd"]: "var(--mulbit-sidebar-space)", background: "var(--mulbit-color-bg-layer-default)", minHeight: "100vh" }}>
        <TopNavigation.Root title={at} align="start" leading={<Sidebar.Trigger hideWhenOpen render={<TopNavigation.IconButton icon={<SidebarIcon />} />} />} trailing={<TopNavigation.IconButton icon={<MoreIcon />} aria-label="더 보기" />} />
      </main>
    </Sidebar.Root>
  );
}

/** `&show=bar|dock|drawer`, and rows without it. */
export default function Scene() {
  const shows: Record<string, () => React.ReactNode> = { bar: Bar, dock: Dock, drawer: Drawer };
  const Show = shows[query.get("show") ?? ""] ?? Rows;
  return <Show />;
}
