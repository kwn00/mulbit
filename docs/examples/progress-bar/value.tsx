import { useEffect, useState } from "react";
import { ActionButton, Card, ProgressBar } from "@mulbit/react";

export default function Value() {
  const [running, setRunning] = useState(false);
  const [value, setValue] = useState(0);
  const done = value === 100;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setValue((now) => Math.min(100, now + 4)), 200);
    return () => clearInterval(timer);
  }, [running]);

  function toggle() {
    if (done) setValue(0);
    setRunning(done || !running);
  }

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <ProgressBar label={done ? "제주 지도를 받았어요" : "제주 지도 받기"} value={value} showValue />
      <ActionButton variant="neutralWeak" onClick={toggle}>
        {done ? "다시 받기" : running ? "잠시 멈추기" : value ? "이어서 받기" : "받기"}
      </ActionButton>
    </Card>
  );
}
