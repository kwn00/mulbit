import { Card, TextField } from "@mulbit/react";

export default function Thumbnail() {
  return (
    <Card style={{ width: 236 }}>
      <TextField label="별명" defaultValue="아침 바다" clearable />
    </Card>
  );
}
