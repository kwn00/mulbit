import { useState } from "react";
import { ActionButton, Card, Tooltip, VStack } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const Fold = icon("M4 5h16v14H4zM10 5v14");
const places = [
  { name: "받은 편지함", icon: icon("M4 13l2.500-8h11l2.500 8v6H4zM4 13h5a3 3 0 0 0 6 0h5") },
  { name: "보낸 편지", icon: icon("M20 4L4 10.500l6.500 3 3 6.500zM20 4l-9.500 9.500") },
  { name: "휴지통", icon: icon("M5 7h14M10 4h4M7 7l.8 13h8.400L17 7") },
];

export default function Conditional() {
  const [folded, setFolded] = useState(true);
  return (
    <Card padding="none" style={{ padding: 8 }}>
      <VStack gap="x1" align="start">
        <ActionButton variant="ghost" icon={Fold} aria-label="사이드바 접기" aria-pressed={folded} onClick={() => setFolded(!folded)} />
        {places.map((place) => (
          <Tooltip key={place.name} content={place.name} side="inline-end" disabled={!folded}>
            {folded ? (
              <ActionButton variant="ghost" icon={place.icon} aria-label={place.name} />
            ) : (
              <ActionButton variant="ghost" prefixIcon={place.icon}>
                {place.name}
              </ActionButton>
            )}
          </Tooltip>
        ))}
      </VStack>
    </Card>
  );
}
