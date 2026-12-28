import { Card, TextField } from "@mulbit/react";

export default function Sizes() {
  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <TextField size="large" label="Large" defaultValue="높이 52px" />
      <TextField size="medium" label="Medium" defaultValue="높이 44px" />
    </Card>
  );
}
