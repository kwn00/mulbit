import { useState } from "react";
import { ActionButton, Callout, Card, QuantityPicker, Text } from "@mulbit/react";

const guests = [
  { name: "adults", label: "어른", about: "만 13세부터", first: 0 },
  { name: "children", label: "어린이", about: "만 2세부터 12세까지", first: 1 },
];

export default function Form() {
  const [error, setError] = useState("");
  const [found, setFound] = useState("");

  function submit(form: HTMLFormElement) {
    const data = new FormData(form);
    const adults = Number(data.get("adults"));
    const children = Number(data.get("children"));
    setError(adults ? "" : "어른을 한 명 이상 골라주세요");
    setFound(adults ? `어른 ${adults}명, 어린이 ${children}명이 묵을 방을 찾았어요` : "");
  }

  return (
    <Card style={{ width: "min(100%, 380px)" }}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(event.currentTarget);
        }}
        style={{ display: "grid", gap: 20 }}
      >
        {guests.map(({ name, label, about, first }) => (
          <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <div style={{ display: "grid", gap: 2 }}>
              <Text weight="semibold">{label}</Text>
              <Text textStyle="t4" tone="neutralMuted">
                {about}
              </Text>
            </div>
            <QuantityPicker name={name} aria-label={label} defaultValue={first} max={8} invalid={name === "adults" && !!error} />
          </div>
        ))}
        <ActionButton type="submit" size="large" fullWidth>
          방 찾기
        </ActionButton>
        {error && <Callout live="assertive" tone="critical" title={error} description="어린이만으로는 묵을 수 없어요" />}
        {found && <Callout live="polite" tone="positive" title={found} />}
      </form>
    </Card>
  );
}
