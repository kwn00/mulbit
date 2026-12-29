import { DirectionProvider } from "@base-ui/react/direction-provider";
import { GlassSurface } from "../../../src/components/glass-surface/glass-surface.tsx";
import { Slider } from "../../../src/components/slider/index.ts";
import { card, Columns } from "./checkbox.tsx";

const column = { ...card, gap: 28, justifyItems: "stretch" } as const;

/** `&dir=rtl` turns it round. A slider also has to be told by the provider, as it measures where it is pressed. */
const rtl = location.search.includes("dir=rtl");
if (rtl) document.documentElement.dir = "rtl";

export default function Scene() {
  return (
    <DirectionProvider direction={rtl ? "rtl" : "ltr"}>
      <Columns>
        <div style={column}>
          <Slider label="음량" defaultValue={40} showValue />
          <Slider label="밝기" description="어두운 곳에서는 자동으로 낮아져요" defaultValue={0.7} min={0} max={1} step={0.01} format={{ style: "percent" }} showValue />
          <Slider
            label="가격대"
            defaultValue={[20000, 70000]}
            min={0}
            max={100000}
            step={1000}
            minStepsBetweenValues={5}
            format={{ style: "currency", currency: "KRW" }}
            locale="ko-KR"
            showValue
          />
          <Slider
            label="글자 크기"
            defaultValue={2}
            min={0}
            max={4}
            marks={[{ value: 0, label: "아주 작게" }, { value: 1 }, { value: 2, label: "보통" }, { value: 3 }, { value: 4, label: "아주 크게" }]}
          />
        </div>
        <GlassSurface material="regular" elevation="floating" style={{ ...column, background: undefined }}>
          <Slider label="빠르기" size="small" defaultValue={1} min={0.5} max={2} step={0.25} showValue marks={[{ value: 0.5, label: "0.5" }, { value: 1, label: "1" }, { value: 1.5, label: "1.5" }, { value: 2, label: "2" }]} />
          <Slider aria-label="이름 없는 슬라이더" defaultValue={60} tone="neutral" />
          <Slider aria-label="값만 보이는 슬라이더" defaultValue={0} showValue />
          <Slider aria-label="끝까지 민 슬라이더" defaultValue={100} />
        </GlassSurface>
        <div style={column}>
          <Slider label="사용할 수 없음" disabled defaultValue={30} showValue />
          <Slider label="아주 긴 이름을 가진 슬라이더라서 두 줄로 나뉘어도 값과 겹치지 않아요" defaultValue={[25, 75]} showValue description="설명은 한 줄을 모두 써요. 값이 놓인 자리 아래까지 이어져요" />
          <Slider aria-label="가까운 둘" defaultValue={[46, 52]} />
          <Slider label="따뜻하기" errorMessage="50보다 낮게 맞춰 주세요" defaultValue={80} showValue />
        </div>
      </Columns>
      {/* From edge to edge of the page. */}
      <Slider aria-label="재생 위치" defaultValue={100} />
      <Slider aria-label="처음부터" size="small" defaultValue={0} />
    </DirectionProvider>
  );
}
