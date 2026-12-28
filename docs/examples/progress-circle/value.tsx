import { useEffect, useState } from "react";
import { ActionButton, List, ListItem, ProgressCircle } from "@mulbit/react";

const maps = [
  { name: "제주 지도", size: "128MB" },
  { name: "부산 지도", size: "96MB" },
];

function MapItem({ name, size }: (typeof maps)[number]) {
  const [received, setReceived] = useState<number>();
  const receiving = received !== undefined && received < 100;

  useEffect(() => {
    if (!receiving) return;
    const timer = setInterval(() => setReceived((now = 0) => Math.min(100, now + 5)), 200);
    return () => clearInterval(timer);
  }, [receiving]);

  return (
    <ListItem
      title={name}
      description={receiving ? `${received}% 받았어요` : received === 100 ? "인터넷 없이도 볼 수 있어요" : size}
      suffix={
        receiving ? (
          <ProgressCircle size="small" tone="brand" value={received} aria-label={`${name} 받는 중`} />
        ) : received === 100 ? null : (
          <ActionButton size="xsmall" variant="neutralWeak" aria-label={`${name} 받기`} onClick={() => setReceived(0)}>
            받기
          </ActionButton>
        )
      }
    />
  );
}

export default function Value() {
  return (
    <List variant="inset" style={{ width: "min(100%, 360px)" }}>
      {maps.map((map) => (
        <MapItem key={map.name} {...map} />
      ))}
    </List>
  );
}
