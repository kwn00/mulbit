import { GlassSurface } from "../../../src/components/glass-surface/glass-surface.tsx";
import { Switch } from "../../../src/components/switch/index.ts";
import { card, Columns } from "./checkbox.tsx";

export default function Scene() {
  return (
    <Columns>
      <div style={card}>
        <Switch defaultChecked label="알림 받기" description="새 글이 올라오면 알려드려요" />
        <Switch label="위치를 쓰도록 허락하기. 앱을 쓰는 동안에만 쓰고 저장하지 않아요" />
        <Switch size="small" label="자동 재생" defaultChecked />
        <Switch size="small" label="데이터 아끼기" description="사진을 작게 불러와요" />
        <Switch disabled defaultChecked label="사용할 수 없음" description="설명도 함께 흐려져요" />
        <Switch disabled label="사용할 수 없음" />
      </div>
      <GlassSurface material="regular" elevation="floating" style={{ ...card, background: undefined, justifyItems: "stretch" }}>
        <Switch labelPosition="start" defaultChecked label="비행기 모드" />
        <Switch labelPosition="start" label="블루투스" description="가까운 기기를 찾아요" />
        <Switch labelPosition="start" size="small" tone="neutral" defaultChecked label="방해 금지" />
        <div style={{ display: "flex", gap: 16 }}>
          <Switch aria-label="끔" />
          <Switch aria-label="켬" defaultChecked />
          <Switch aria-label="작게" size="small" defaultChecked tone="neutral" />
        </div>
      </GlassSurface>
      <div style={{ ...card, background: undefined }}>
        <Switch aria-label="사진 위 끔" />
        <Switch aria-label="사진 위 켬" defaultChecked />
      </div>
    </Columns>
  );
}
