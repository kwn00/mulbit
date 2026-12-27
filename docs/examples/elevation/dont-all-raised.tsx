import { ActionButton, Card, CardHeader } from "mulbit";

export default function DontAllRaised() {
  return (
    <div style={{ position: "relative", display: "grid", gap: 8, width: "min(100%, 270px)" }}>
      {["물안경", "오리발"].map((title) => (
        <Card key={title} style={{ boxShadow: "var(--mulbit-shadow-glass-floating)" }}>
          <CardHeader title={title} />
        </Card>
      ))}
      <ActionButton variant="glass" style={{ position: "absolute", right: 12, bottom: 12 }}>
        준비물 추가
      </ActionButton>
    </div>
  );
}
