import { Callout } from "@mulbit/react";

export default function DontColourOnly() {
  return <Callout tone="critical" title="안내" description="결제 정보를 확인해 주세요." style={{ width: "min(100%, 320px)" }} />;
}
