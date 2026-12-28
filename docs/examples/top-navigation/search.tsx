import { useState } from "react";
import { List, ListItem, SearchField, TopNavigation } from "@mulbit/react";

const places = ["안개 호수", "얕은 바다", "노을 지는 만", "연못 숲길", "새벽 나루", "겨울 강변", "물소리 계곡"];

export default function Search() {
  const [word, setWord] = useState("");

  return (
    <div style={{ width: "min(100%, 360px)", height: 320, borderRadius: 36, overflow: "hidden", isolation: "isolate", background: "var(--mulbit-color-bg-layer-default)" }}>
      <div style={{ height: "100%", overflowY: "auto" }}>
        <TopNavigation.Root align="start" leading={<TopNavigation.BackButton />}>
          <SearchField variant="glass" size="medium" placeholder="물가 이름" value={word} onValueChange={setWord} />
        </TopNavigation.Root>
        <List aria-label="찾은 물가">
          {places
            .filter((place) => place.includes(word.trim()))
            .map((place) => (
              <ListItem key={place} title={place} />
            ))}
        </List>
      </div>
    </div>
  );
}
