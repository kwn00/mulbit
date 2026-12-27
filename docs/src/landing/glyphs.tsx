import type { ReactNode } from "react";

const glyph = (shape: ReactNode, filled = false) =>
  function Glyph() {
    return (
      <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={filled ? 1.2 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {shape}
      </svg>
    );
  };
const line = (d: string) => glyph(<path d={d} />);
const solid = (d: string) => glyph(<path d={d} />, true);

export const HomeGlyph = solid("M12 3.800l8.200 7.200v8.200a1.300 1.300 0 0 1-1.300 1.300h-4.200v-5.700H9.300v5.700H5.100a1.300 1.300 0 0 1-1.300-1.300V11z");
export const NewGlyph = solid("M4.500 4.500h6v6h-6zM13.500 4.500h6v6h-6zM4.500 13.500h6v6h-6zM13.500 13.500h6v6h-6z");
export const RadioGlyph = line("M12 12h.01M8.600 8.600a4.800 4.800 0 0 0 0 6.800M15.400 8.600a4.800 4.800 0 0 1 0 6.800M5.600 5.600a9 9 0 0 0 0 12.800M18.400 5.600a9 9 0 0 1 0 12.800");
export const LibraryGlyph = solid("M4.500 10h15v10h-15zM6.500 6.800h11M9 3.800h6");
export const PlayGlyph = solid("M8 5.200v13.600L18.800 12z");
export const PauseGlyph = solid("M7.500 5.500h2.500v13H7.500zM14 5.500h2.500v13H14z");
export const NextGlyph = solid("M4.500 6v12l8-6zM12.500 6v12l8-6z");
export const SongGlyph = line("M10 17V5.500L18 4v11M10 17a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM18 15a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z");
export const ClockGlyph = line("M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.200 2");
export const PeopleGlyph = line("M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.800 19.500c.5-3.200 3-5 6.200-5s5.700 1.800 6.200 5M15.500 4.800a3.500 3.500 0 0 1 0 6.400M17.500 14.800c2 .7 3.300 2.300 3.700 4.700");
export const HeartGlyph = line("M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z");
export const HeartFullGlyph = solid("M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z");
export const ShareGlyph = line("M12 15V3.800M8 7.300l4-3.500 4 3.500M7 11H5v9.500h14V11h-2");
export const MoreGlyph = glyph(<path strokeWidth="3" d="M5.500 12h.01M12 12h.01M18.500 12h.01" />);
export const PlusGlyph = glyph(<path strokeWidth="2" d="M12 5v14M5 12h14" />);
export const PhotoGlyph = line("M4 6.500A1.500 1.500 0 0 1 5.500 5h13A1.500 1.500 0 0 1 20 6.500v11a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500zM4 16l4.500-4.500L13 16l2.500-2.500L20 18M15.500 9h.01");
export const PenGlyph = line("M4.500 19.500l1-4L16 5a2.120 2.120 0 0 1 3 3L8.500 18.500z");
export const PinGlyph = line("M12 21s-6.500-5.800-6.500-11a6.500 6.500 0 0 1 13 0c0 5.200-6.500 11-6.500 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z");
export const CopyGlyph = line("M9 9h9.500A1.500 1.500 0 0 1 20 10.500V19a1.500 1.500 0 0 1-1.500 1.500H9A1.500 1.500 0 0 1 7.500 19v-8.500A1.500 1.500 0 0 1 9 9zM16 6V5a1.500 1.500 0 0 0-1.500-1.500H5A1.500 1.500 0 0 0 3.500 5v9.500A1.500 1.500 0 0 0 5 16");
export const FolderGlyph = line("M3.500 7A1.500 1.500 0 0 1 5 5.500h4.500l2 2.500H19a1.500 1.500 0 0 1 1.500 1.500V17a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 17z");
export const TrashGlyph = line("M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500");
export const BackGlyph = line("M14.500 6l-6 6 6 6");
export const ForthGlyph = line("M9.500 6l6 6-6 6");
export const SidebarGlyph = line("M7 4.500h10a3.500 3.500 0 0 1 3.500 3.500v8a3.500 3.500 0 0 1-3.500 3.500H7A3.500 3.500 0 0 1 3.500 16V8A3.500 3.500 0 0 1 7 4.500zM9.500 4.500v15");
