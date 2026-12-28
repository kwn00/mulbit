import { Card, TextField } from "@mulbit/react";

export default function DoLabel() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <TextField label="태어난 날" inputMode="numeric" placeholder="19990101" defaultValue="19940618" />
    </Card>
  );
}
