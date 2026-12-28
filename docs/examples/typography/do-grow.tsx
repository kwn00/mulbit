import { Text } from "@mulbit/react";

// 브라우저의 글자 크기를 두 배로 키운 사용자의 화면입니다.
const doubled = { fontSize: "calc(var(--mulbit-font-size-t4) * 2)", lineHeight: "calc(var(--mulbit-line-height-t4) * 2)" };

export default function DoGrow() {
  return (
    <div
      style={{
        display: "grid",
        alignItems: "center",
        width: 250,
        minHeight: 56,
        padding: "12px 20px",
        borderRadius: "var(--mulbit-radius-r5)",
        background: "var(--mulbit-color-bg-layer-default)",
      }}
    >
      <Text style={doubled}>예약이 확정되었어요</Text>
    </div>
  );
}
