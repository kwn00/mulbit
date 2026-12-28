import { Card, Field } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ width: 220 }}>
      <Field label="이름" indicator="선택" description="도움이 되는 설명">
        <div style={{ height: 44, borderRadius: 12, border: "1.5px dashed var(--mulbit-color-fg-brand)", background: "var(--mulbit-color-bg-brand-weak)" }} />
      </Field>
    </Card>
  );
}
