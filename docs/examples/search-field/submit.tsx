import { useState } from "react";
import { Chip, SearchField } from "@mulbit/react";

export default function Submit() {
  const [word, setWord] = useState("");
  const [recent, setRecent] = useState(["성수동 카페", "전시", "자전거 대여소"]);

  function search(next: string) {
    if (!next.trim()) return;
    setWord(next);
    setRecent([next, ...recent.filter((each) => each !== next)].slice(0, 4));
  }

  return (
    <div style={{ display: "grid", gap: 14, width: "min(100%, 400px)" }}>
      <SearchField variant="glass" placeholder="동네, 가게, 전시 검색" value={word} onValueChange={setWord} onSubmit={search} />
      <div role="group" aria-label="최근 검색어" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {recent.map((each) => (
          <Chip key={each} variant="glass" onClick={() => search(each)}>
            {each}
          </Chip>
        ))}
      </div>
    </div>
  );
}
