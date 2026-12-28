import { Card, TextField } from "@mulbit/react";

export default function DoTypeIt() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <TextField label="태어난 해" inputMode="numeric" placeholder="1999" suffix="년" defaultValue="1994" />
    </Card>
  );
}
