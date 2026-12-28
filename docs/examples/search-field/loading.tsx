import { useEffect, useState } from "react";
import { SearchField } from "@mulbit/react";

export default function Loading() {
  const [word, setWord] = useState("을지로 노포");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!word) return setLoading(false);
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, [word]);

  return (
    <div style={{ width: "min(100%, 380px)" }}>
      <SearchField variant="glass" placeholder="가게 이름이나 메뉴" value={word} onValueChange={setWord} loading={loading} />
    </div>
  );
}
