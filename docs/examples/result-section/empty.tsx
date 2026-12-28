import { useState } from "react";
import { ActionButton, Card, List, ListItem, ResultSection } from "@mulbit/react";

export default function Empty() {
  const [notes, setNotes] = useState<string[]>([]);

  return (
    <Card padding="none" style={{ width: "min(100%, 360px)", minHeight: 280 }}>
      {notes.length ? (
        <List aria-label="여행 기록">
          {notes.map((note) => (
            <ListItem key={note} title={note} description="방금 전" />
          ))}
        </List>
      ) : (
        <ResultSection
          size="medium"
          asset={
            <svg viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 6h22a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H12zM12 6v36M19 16h12M19 23h8" />
            </svg>
          }
          title="아직 쓴 기록이 없어요"
          description="오늘 본 풍경을 한 줄로 남겨 보세요."
          primaryAction={
            <ActionButton size="small" variant="neutralWeak" onClick={() => setNotes(["바람이 많이 부는 아침"])}>
              첫 기록 쓰기
            </ActionButton>
          }
        />
      )}
    </Card>
  );
}
