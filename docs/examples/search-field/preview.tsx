import { SearchField } from "@mulbit/react";

export default function Preview() {
  return (
    <div style={{ width: "min(100%, 400px)" }}>
      <SearchField variant="glass" placeholder="장소, 정류장, 주소 검색" />
    </div>
  );
}
