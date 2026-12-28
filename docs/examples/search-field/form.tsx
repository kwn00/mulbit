import { useState } from "react";
import { ActionButton, SearchField, Text } from "@mulbit/react";

export default function Form() {
  const [address, setAddress] = useState("");

  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "center", width: "min(100%, 440px)" }}>
      <form
        role="search"
        action="/search"
        onSubmit={(event) => {
          event.preventDefault(); // 예시라서 화면을 옮기지 않습니다.
          setAddress(`/search?${new URLSearchParams({ q: String(new FormData(event.currentTarget).get("q")) })}`);
        }}
        style={{ display: "flex", gap: 8, width: "100%" }}
      >
        <SearchField name="q" size="medium" variant="glass" placeholder="도움말 검색" defaultValue="환불" />
        <ActionButton type="submit" variant="neutralSolid">
          검색
        </ActionButton>
      </form>
      <Text role="status" textStyle="t4">
        {address ? decodeURI(address) : "검색을 누르면 옮겨 갈 주소가 보여요"}
      </Text>
    </div>
  );
}
