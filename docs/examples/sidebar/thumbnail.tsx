import type { CSSProperties } from "react";
import { Sidebar } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function Thumbnail() {
  return (
    <Sidebar.Root position="absolute" defaultValue="home" style={{ "--mulbit-sidebar-width": "168px", width: "100%", height: "100%" } as CSSProperties}>
      <Sidebar.Content aria-label="음악" style={{ paddingBlock: 6 }}>
        <Sidebar.Body>
          <Sidebar.Group>
            <Sidebar.Item value="home" icon={icon("M4 10.800l8-6.800 8 6.800V20H4z")}>
              홈
            </Sidebar.Item>
            <Sidebar.Item value="new" icon={icon("M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z")} suffix={12}>
              소식
            </Sidebar.Item>
            <Sidebar.Item value="albums" icon={icon("M6 9h12v11H6zM7.500 6.500h9M9 4h6")}>
              앨범
            </Sidebar.Item>
          </Sidebar.Group>
        </Sidebar.Body>
      </Sidebar.Content>
    </Sidebar.Root>
  );
}
