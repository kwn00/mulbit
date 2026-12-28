import { SearchField } from "@mulbit/react";

export default function DoHint() {
  return (
    <div style={{ width: "min(100%, 270px)" }}>
      <SearchField variant="glass" placeholder="요리 이름이나 재료" />
    </div>
  );
}
