import { Accordion } from "@mulbit/react";

const questions = [
  { value: "water", title: "얼마나 자주 물을 주나요?", answer: "흙의 겉이 마르면 주세요. 여름에는 이틀, 겨울에는 일주일쯤이에요." },
  { value: "light", title: "창가에 두어도 되나요?", answer: "아침 햇빛은 좋지만 한낮의 볕은 잎을 태워요. 얇은 커튼을 쳐 주세요." },
  { value: "leaf", title: "잎이 노랗게 변해요", answer: "물이 많다는 뜻이에요. 화분 아래에 고인 물이 있는지 살펴보세요." },
];

export default function Separated() {
  return (
    <Accordion.Root variant="separated" style={{ width: "min(100%, 440px)", margin: "0 auto" }}>
      {questions.map(({ value, title, answer }) => (
        <Accordion.Item key={value} value={value}>
          <Accordion.Trigger>{title}</Accordion.Trigger>
          <Accordion.Content>{answer}</Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
