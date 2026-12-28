import { useState } from "react";
import { Card, Field, FieldControl } from "@mulbit/react";

export default function Native() {
  const [file, setFile] = useState("");
  const wrong = file !== "" && !/\.(jpe?g|png)$/i.test(file);

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <Field label="증명사진" name="photo" required description="회원증에 넣어드려요" errorMessage={wrong && "JPG나 PNG 파일을 골라주세요"}>
        <FieldControl
          render={<input type="file" />}
          onValueChange={setFile}
          style={{ minWidth: 0, padding: "14px 18px", borderRadius: "var(--mulbit-radius-r4)", background: "var(--mulbit-color-bg-on-glass-weak)", font: "inherit" }}
        />
      </Field>
    </Card>
  );
}
