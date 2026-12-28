import { useState } from "react";
import { ActionButton, List, ListItem, snackbar } from "@mulbit/react";

const Trash = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 7h14M10 4h4M7 7l.8 13h8.400L17 7" />
  </svg>
);
const all = ["우유와 달걀 사기", "토요일 기차표 예매", "화분에 물 주기"];

export default function Undo() {
  const [memos, setMemos] = useState(all);

  function remove(memo: string) {
    setMemos((now) => now.filter((each) => each !== memo));
    snackbar({
      title: "메모를 지웠어요",
      action: {
        label: "되돌리기",
        onClick: () => setMemos((now) => all.filter((each) => each === memo || now.includes(each))),
      },
    });
  }

  return (
    <List variant="inset" aria-label="메모" style={{ width: "min(100%, 340px)" }}>
      {memos.map((memo) => (
        <ListItem
          key={memo}
          title={memo}
          suffix={<ActionButton variant="ghost" size="small" icon={Trash} aria-label={`${memo} 지우기`} onClick={() => remove(memo)} />}
        />
      ))}
      {!memos.length && <ListItem title="메모가 없어요" disabled />}
    </List>
  );
}
