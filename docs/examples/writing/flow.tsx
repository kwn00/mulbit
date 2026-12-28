import { useState } from "react";
import { ActionButton, Card, List, ListItem, ResultSection, snackbar } from "@mulbit/react";

const albums = [
  { id: "jeju", name: "제주의 봄", count: 24 },
  { id: "cat", name: "콩이 생일", count: 9 },
  { id: "walk", name: "퇴근길 하늘", count: 61 },
];

export default function Flow() {
  const [removed, setRemoved] = useState<string[]>([]);
  const left = albums.filter((album) => !removed.includes(album.id));

  function remove(id: string) {
    setRemoved((ids) => [...ids, id]);
    snackbar({
      title: "앨범을 삭제했어요",
      action: { label: "되돌리기", onClick: () => setRemoved((ids) => ids.filter((each) => each !== id)) },
    });
  }

  return (
    <Card padding="none" style={{ width: "min(100%, 360px)", minHeight: 240, justifyContent: "center" }}>
      {left.length > 0 ? (
        <List style={{ marginBottom: "auto" }}>
          {left.map((album) => (
            <ListItem
              key={album.id}
              title={album.name}
              description={`사진 ${album.count}장`}
              suffix={
                <ActionButton variant="neutralWeak" size="small" aria-label={`${album.name} 삭제`} onClick={() => remove(album.id)}>
                  삭제
                </ActionButton>
              }
            />
          ))}
        </List>
      ) : (
        <ResultSection
          size="medium"
          headingLevel={3}
          title="아직 앨범이 없어요"
          description="사진을 골라 첫 앨범을 만들어보세요"
          primaryAction={<ActionButton onClick={() => setRemoved([])}>앨범 만들기</ActionButton>}
        />
      )}
    </Card>
  );
}
