import { type KeyboardEvent, useState } from "react";
import { ActionButton, Card, TextArea } from "@mulbit/react";

const Send = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);

export default function Composer() {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(["오늘 저녁 일곱 시, 선착장 앞에서 만나요."]);

  function send() {
    if (!text.trim()) return;
    setSent([...sent, text.trim()]);
    setText("");
  }

  return (
    <div style={{ display: "grid", gap: 12, width: "min(100%, 380px)" }}>
      {sent.map((message, i) => (
        <Card key={i} style={{ justifySelf: "end", maxWidth: "85%", padding: "10px 16px", whiteSpace: "pre-wrap", wordBreak: "keep-all", overflowWrap: "anywhere" }}>
          {message}
        </Card>
      ))}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 8, marginTop: 8 }}>
        <TextArea
          variant="glass"
          size="medium"
          aria-label="메시지"
          placeholder="메시지 보내기"
          minRows={1}
          maxRows={5}
          value={text}
          onValueChange={setText}
          onKeyDown={(event: KeyboardEvent) => {
            // 한글을 조합하는 중에 누른 Enter는 글자를 완성할 뿐입니다. Safari는 이것을 keyCode로만 알려줍니다.
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
            event.preventDefault();
            send();
          }}
        />
        <ActionButton icon={<Send />} aria-label="보내기" onClick={send} />
      </div>
    </div>
  );
}
