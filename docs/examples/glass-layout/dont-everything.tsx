import { ActionButton, GlassSurface } from "@mulbit/react";

export default function DontEverything() {
  return (
    <div style={{ position: "relative", width: 260 }}>
      <GlassSurface material="thin" style={{ padding: 20 }}>
        내용까지 유리라서 뒤의 무늬와 글자가 섞입니다. 어느 것이 앞에 있는지도 알기 어렵습니다.
      </GlassSurface>
      <ActionButton variant="glass" size="small" style={{ position: "absolute", right: 12, bottom: -18 }}>
        더 보기
      </ActionButton>
    </div>
  );
}
