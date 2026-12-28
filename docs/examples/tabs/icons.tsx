import { useState } from "react";
import { NotificationBadge, Tabs } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Icons() {
  const [open, setOpen] = useState("photos");

  return (
    <Tabs.Root value={open} onValueChange={setOpen}>
      <Tabs.List variant="pill" aria-label="여행 앨범">
        <Tabs.Trigger value="photos" icon={icon("M4 5h16v14H4zM4.500 17l5-5.500 4 4 2.500-2.500 3.500 3.500M15.500 9.500h.01")}>
          사진
        </Tabs.Trigger>
        <Tabs.Trigger value="map" icon={icon("M12 21s7-6.200 7-11.300A7 7 0 0 0 5 9.700C5 14.800 12 21 12 21z")}>
          지도
        </Tabs.Trigger>
        <Tabs.Trigger
          value="talk"
          icon={icon("M4 5h16v11.500h-8.500L7 20.500v-4H4z")}
          badge={<NotificationBadge count={4} show={open !== "talk"} label="새 댓글 4개" />}
        >
          댓글
        </Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
  );
}
