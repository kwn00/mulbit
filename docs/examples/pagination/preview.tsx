import { useState } from "react";
import { List, ListItem, Pagination, VStack } from "@mulbit/react";

const titles = ["얕은 바다 산책로가 다시 열려요", "안개 호수 새벽 버스가 늘어나요", "연못 숲길에 새 벤치를 놓았어요", "겨울 강변 축제 신청을 받아요", "노을 지는 만의 주차장이 넓어졌어요"];
const notices = Array.from({ length: 36 }, (_, i) => ({ id: 36 - i, title: titles[i % titles.length]! }));
const PER_PAGE = 3;

export default function Preview() {
  const [page, setPage] = useState(1);

  return (
    <VStack gap="x6" style={{ width: "min(100%, 480px)" }}>
      <List variant="inset" aria-label="소식">
        {notices.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(({ id, title }) => (
          <ListItem key={id} title={title} description={`${id}번째 소식`} />
        ))}
      </List>
      <Pagination count={Math.ceil(notices.length / PER_PAGE)} page={page} onPageChange={setPage} />
    </VStack>
  );
}
