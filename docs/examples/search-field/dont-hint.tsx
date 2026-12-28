import { SearchField } from "@mulbit/react";

export default function DontHint() {
  return (
    <div style={{ width: "min(100%, 270px)" }}>
      <SearchField variant="glass" placeholder="검색어를 입력하세요" />
    </div>
  );
}
