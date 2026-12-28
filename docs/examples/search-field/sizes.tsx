import { SearchField } from "@mulbit/react";

export default function Sizes() {
  return (
    <div style={{ display: "grid", gap: 16, width: "min(100%, 380px)" }}>
      <SearchField variant="glass" size="large" placeholder="Large 52px" />
      <SearchField variant="glass" size="medium" placeholder="Medium 44px" />
    </div>
  );
}
