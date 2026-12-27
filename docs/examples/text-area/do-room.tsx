import { Card, TextArea } from "mulbit";

export default function DoRoom() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <TextArea size="medium" label="자기소개" minRows={4} />
    </Card>
  );
}
