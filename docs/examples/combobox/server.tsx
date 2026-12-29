import { useEffect, useState } from "react";
import { Card, ComboboxField, type ComboboxFieldOption } from "@mulbit/react";

const books = ["물의 언어", "바다를 읽는 법", "바람이 머문 자리", "밤의 도서관", "숲을 짓는 사람들", "유리의 역사", "작은 부엌", "조용한 산책"];

/** 서버를 대신합니다. 실제로는 fetch(`/books?q=${query}`, { signal })입니다. */
const search = (query: string) =>
  new Promise<ComboboxFieldOption[]>((done) => {
    const found = books.filter((title) => title.includes(query)).map((title) => ({ value: title, label: title }));
    setTimeout(() => done(found), 700);
  });

export default function Server() {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; options: ComboboxFieldOption[] }>({ query: "", options: [] });

  useEffect(() => {
    if (!query) return setFound({ query, options: [] });
    let late = false;
    // 글자마다 묻지 않고, 잠깐 멈췄을 때 묻습니다.
    const timer = setTimeout(async () => {
      const options = await search(query);
      if (!late) setFound({ query, options });
    }, 200);
    return () => {
      late = true;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <ComboboxField
        label="읽고 있는 책"
        filter={null}
        // 지난 글자의 답은 새 답을 기다리는 동안 보여주지 않습니다.
        options={found.query === query ? found.options : []}
        loading={found.query !== query}
        onQueryChange={setQuery}
        empty={query ? `"${query}"에 맞는 책이 없어요` : "제목의 한 글자만 적어도 찾아드려요"}
        placeholder="책 제목"
      />
    </Card>
  );
}
