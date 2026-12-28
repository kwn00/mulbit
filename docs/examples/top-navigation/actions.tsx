import { ActionButton, Menu, TextArea, TopNavigation } from "@mulbit/react";

const icon = (d: string, strokeWidth = 2) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const screen = { height: 240, borderRadius: 32, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" } as const;

export default function Actions() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 20, width: "100%", maxWidth: 680 }}>
      <div style={screen}>
        <TopNavigation.Root
          title="겨울 바다"
          headingLevel={2}
          leading={<TopNavigation.BackButton />}
          trailing={
            <>
              <TopNavigation.IconButton aria-label="공유하기" icon={icon("M12 14.500V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1")} />
              <Menu.Root>
                <Menu.Trigger render={<TopNavigation.IconButton aria-label="더 보기" icon={icon("M5 12h.01M12 12h.01M19 12h.01", 3.4)} />} />
                <Menu.Content align="end">
                  <Menu.Item>이름 바꾸기</Menu.Item>
                  <Menu.Item>사진 순서 바꾸기</Menu.Item>
                  <Menu.Separator />
                  <Menu.Item tone="critical">앨범 삭제</Menu.Item>
                </Menu.Content>
              </Menu.Root>
            </>
          }
        />
        <img src="./bg/mist.webp" alt="" style={{ display: "block", width: "calc(100% - 32px)", height: 160, margin: "4px 16px", borderRadius: 20, objectFit: "cover" }} />
      </div>
      <div style={screen}>
        <TopNavigation.Root
          title="새 글"
          headingLevel={2}
          leading={<TopNavigation.IconButton aria-label="닫기" icon={icon("M6 6l12 12M18 6L6 18")} />}
          trailing={<ActionButton variant="ghost">올리기</ActionButton>}
        />
        <div style={{ padding: "4px 16px" }}>
          <TextArea label="내용" hideLabel minRows={4} defaultValue="파도 소리가 창문을 넘어왔다." />
        </div>
      </div>
    </div>
  );
}
