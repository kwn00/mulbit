import { GlassSurface } from "../../../src/components/glass-surface/glass-surface.tsx";
import { RadioGroup, RadioGroupItem } from "../../../src/components/radio-group/index.ts";
import { card, Columns } from "./checkbox.tsx";

export default function Scene() {
  return (
    <Columns>
      <div style={card}>
        <RadioGroup label="백업 주기" description="와이파이에 연결되어 있을 때만 백업해요" defaultValue="day" name="backup">
          <RadioGroupItem value="day" label="매일" description="밤사이에 자동으로 해요" />
          <RadioGroupItem value="week" label="매주" />
          <RadioGroupItem value="month" label="매달" disabled />
          <RadioGroupItem value="never" label="하지 않음. 휴대폰을 잃어버리면 사진과 대화를 되찾을 수 없어요" />
        </RadioGroup>
        <RadioGroup label="받는 방법" errorMessage="하나를 골라 주세요" required>
          <RadioGroupItem value="mail" label="이메일" />
          <RadioGroupItem value="text" label="문자" />
        </RadioGroup>
      </div>
      <GlassSurface material="regular" elevation="floating" style={{ ...card, background: undefined }}>
        <RadioGroup label="화면 모드" defaultValue="auto" size="large">
          <RadioGroupItem value="auto" label="시스템 설정에 맞추기" description="낮에는 밝게, 밤에는 어둡게" />
          <RadioGroupItem value="light" label="밝게" />
          <RadioGroupItem value="dark" label="어둡게" />
        </RadioGroup>
        <RadioGroup label="정렬" orientation="horizontal" defaultValue="new" tone="neutral">
          <RadioGroupItem value="new" label="최신순" />
          <RadioGroupItem value="name" label="이름순" />
          <RadioGroupItem value="size" label="크기순" />
        </RadioGroup>
      </GlassSurface>
      <div style={card}>
        <RadioGroup label="사용할 수 없음" disabled defaultValue="a">
          <RadioGroupItem value="a" label="골라져 있음" description="설명도 함께 흐려져요" />
          <RadioGroupItem value="b" label="골라져 있지 않음" />
        </RadioGroup>
        <RadioGroup aria-label="이름 없는 보기" orientation="horizontal" defaultValue="1">
          <RadioGroupItem value="1" aria-label="하나" />
          <RadioGroupItem value="2" aria-label="둘" />
          <RadioGroupItem value="3" aria-label="셋" />
        </RadioGroup>
      </div>
    </Columns>
  );
}
