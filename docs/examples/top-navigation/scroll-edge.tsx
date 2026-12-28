import type { CSSProperties } from "react";
import { Text, TopNavigation } from "@mulbit/react";

const letter = [
  "어제는 호수 건너편까지 걸었어요. 물이 빠진 자리에 작은 발자국이 줄지어 있었는데, 누구의 것인지는 끝내 알아내지 못했어요.",
  "돌아오는 길에는 비가 조금 왔어요. 우산을 펴는 대신 나무 아래에 서서 빗방울이 물 위에 그리는 동그라미를 세었어요.",
  "다음에 오면 같이 세어요. 스무 개까지 세면 비가 그친다고, 선착장 아저씨가 그랬거든요.",
  "추신. 보내 준 책은 절반쯤 읽었어요. 아껴 읽는 중이에요.",
];

const paper = "var(--mulbit-color-bg-brand-weak)";

export default function ScrollEdge() {
  return (
    <div style={{ width: "min(100%, 360px)", height: 360, borderRadius: 40, overflow: "hidden", isolation: "isolate", background: paper }}>
      <div style={{ height: "100%", overflowY: "auto" }}>
        <TopNavigation.Root
          title="은하에게 온 편지"
          headingLevel={2}
          leading={<TopNavigation.BackButton />}
          style={{ "--mulbit-scroll-edge": paper } as CSSProperties}
        />
        <div style={{ padding: "4px 24px 32px" }}>
          {letter.map((paragraph) => (
            <Text key={paragraph} as="p" textStyle="articleBody" style={{ margin: "0 0 20px" }}>
              {paragraph}
            </Text>
          ))}
        </div>
      </div>
    </div>
  );
}
