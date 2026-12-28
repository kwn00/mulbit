import { useState } from "react";
import { Card, Slider } from "@mulbit/react";

export default function States() {
  const [volume, setVolume] = useState(90);

  return (
    <Card padding="large" style={{ width: "min(100%, 360px)", gap: 28 }}>
      <Slider disabled label="마이크" description="이어폰을 연결하면 조절할 수 있어요" defaultValue={40} />
      <Slider
        label="이어폰 음량"
        showValue
        value={volume}
        onValueChange={setVolume}
        description="오래 들어도 괜찮은 크기예요"
        errorMessage={volume > 80 ? "80보다 크면 귀에 무리가 갈 수 있어요" : undefined}
      />
    </Card>
  );
}
