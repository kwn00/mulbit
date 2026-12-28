import { Card, TextField } from "@mulbit/react";

export default function DontPlaceholder() {
  return (
    <Card style={{ width: "min(100%, 280px)" }}>
      <TextField aria-label="태어난 날" inputMode="numeric" placeholder="태어난 날 (예: 19990101)" />
    </Card>
  );
}
