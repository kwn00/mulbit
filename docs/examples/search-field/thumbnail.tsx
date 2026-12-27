import { SearchField } from "mulbit";

export default function Thumbnail() {
  return (
    <div style={{ width: 240 }}>
      <SearchField variant="glass" defaultValue="바다가 보이는 책방" />
    </div>
  );
}
