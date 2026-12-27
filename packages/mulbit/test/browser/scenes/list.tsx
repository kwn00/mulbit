import { useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Avatar } from "../../../src/components/avatar/index.ts";
import { Badge } from "../../../src/components/badge/index.ts";
import { Card, CardHeader } from "../../../src/components/card/index.ts";
import { GlassSurface } from "../../../src/components/glass-surface/index.ts";
import { List, ListHeader, ListItem } from "../../../src/components/list/index.ts";
import { NotificationBadge } from "../../../src/components/notification-badge/index.ts";
import { ProgressCircle } from "../../../src/components/progress-circle/index.ts";
import { HStack, VStack } from "../../../src/components/stack/index.ts";
import { Switch } from "../../../src/components/switch/index.ts";
import { ChevronRightIcon, CloseIcon, InfoCircleIcon, SearchIcon, UserIcon } from "../../../src/icons.tsx";

const none = () => {};

function Settings({ id = "quiet" }: { id?: string }) {
  const [on, setOn] = useState(true);
  return (
    <div>
      <ListHeader id={`${id}-header`}>연결과 알림</ListHeader>
      <List variant="inset" aria-labelledby={`${id}-header`}>
        <ListItem prefix={<SearchIcon />} title="Wi-Fi" suffix={<>물빛 카페 <ChevronRightIcon /></>} onClick={none} />
        <ListItem
          render={<label htmlFor={id} />}
          prefix={<InfoCircleIcon />}
          title="방해 금지"
          suffix={<Switch id={id} checked={on} onCheckedChange={setOn} />}
        />
        <ListItem prefix={<UserIcon />} title="계정" description="프로필, 비밀번호, 로그인한 기기" suffix={<ChevronRightIcon />} href="#account" />
        <ListItem prefix={<InfoCircleIcon />} title="저장 공간" suffix="48.2GB" />
        <ListItem prefix={<InfoCircleIcon />} title="소프트웨어 업데이트" suffix={<ChevronRightIcon />} onClick={none} disabled />
      </List>
    </div>
  );
}

function People({ variant }: { variant: "plain" | "inset" }) {
  return (
    <List variant={variant} aria-label="대화">
      <ListItem
        onClick={none}
        selected
        prefix={<Avatar src="/leaf.webp" />}
        title="이서연"
        description="내일 아침 바다 앞에서 만나요"
        suffix={<NotificationBadge count={3} label="새 메시지 3개" />}
      />
      <ListItem
        onClick={none}
        prefix={<Avatar src="/reef.webp" shape="squircle" />}
        title="산호 모임 준비하는 사람들이 함께 쓰는 아주 긴 이름의 방"
        description="사진을 올려두었어요. 필요한 만큼 내려받고 자유롭게 써도 돼요, 고칠 곳이 있으면 알려주세요."
        suffix={<Badge size="small">12명</Badge>}
      />
      <ListItem
        onClick={none}
        prefix={<Avatar fallback="하" />}
        title="하늘"
        suffix={<ActionButton size="small" variant="neutralWeak" icon={<CloseIcon />} aria-label="하늘 지우기" />}
      />
    </List>
  );
}

/** In a pane with paddings of its own. The text lines up with the title above it. */
function Uploads() {
  return (
    <div>
      <ListHeader id="uploads" bleed suffix="셋">
        올리는 중
      </ListHeader>
      <List bleed aria-labelledby="uploads">
        <ListItem prefix={<ProgressCircle value={30} aria-label="바다.mp4 올린 양" />} title="바다.mp4" description="1.2GB" onClick={none} />
        <ListItem title="물결.jpg" suffix={<ProgressCircle size="small" />} onClick={none} selected />
        <ListItem title="받는 사람" suffix="seoyeon.mulbit.lee@example.com" />
      </List>
    </div>
  );
}

const column = { flex: "1 1 288px", maxWidth: 380 } as const;

export default function Scene() {
  return (
    <HStack gap="x5" align="start" wrap style={{ padding: 16 }}>
      <div style={column}>
        <Settings />
      </div>
      <Card padding="none" style={column}>
        <People variant="plain" />
      </Card>
      <GlassSurface style={{ ...column, padding: "8px 0" }}>
        <ListHeader headingLevel={2} suffix={<a href="#all" style={{ color: "inherit" }}>모두 보기</a>}>
          최근 대화
        </ListHeader>
        <People variant="plain" />
      </GlassSurface>
      <GlassSurface material="thick" style={{ ...column, padding: 16 }}>
        <Settings id="in-glass" />
      </GlassSurface>
      <VStack style={column}>
        <People variant="inset" />
      </VStack>
      <Card style={column}>
        <CardHeader title="보관함" description="카드에는 여백이 있어요" />
        <Uploads />
      </Card>
    </HStack>
  );
}
