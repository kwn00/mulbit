import { useState } from "react";
import { ButtonGroup, ButtonGroupItem, Card, Text, VStack } from "@mulbit/react";

const styles = [
  { id: "bold", name: "굵게", sample: <b>가</b> },
  { id: "italic", name: "기울임", sample: <i>가</i> },
  { id: "underline", name: "밑줄", sample: <u>가</u> },
] as const;

export default function Toggles() {
  const [on, setOn] = useState({ bold: true, italic: false, underline: false });

  return (
    <VStack align="center" style={{ width: "min(100%, 340px)" }}>
      <Card padding="large" style={{ width: "100%", paddingBottom: 48 }}>
        <Text
          textStyle="articleBody"
          style={{
            fontWeight: on.bold ? 700 : 400,
            fontStyle: on.italic ? "italic" : "normal",
            textDecoration: on.underline ? "underline" : "none",
          }}
        >
          파도는 같은 자리로 돌아오지만, 같은 모양으로 돌아오지는 않는다.
        </Text>
      </Card>
      <ButtonGroup aria-label="글자 모양" style={{ marginTop: -24 }}>
        {styles.map(({ id, name, sample }) => (
          <ButtonGroupItem key={id} aria-label={name} pressed={on[id]} onPressedChange={(pressed) => setOn({ ...on, [id]: pressed })}>
            {sample}
          </ButtonGroupItem>
        ))}
      </ButtonGroup>
    </VStack>
  );
}
