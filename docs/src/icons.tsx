import type { SVGProps } from "react";

const line = (paths: string, width = 1.8) =>
  function LineIcon(props: SVGProps<SVGSVGElement>) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
        <path d={paths} />
      </svg>
    );
  };

export const Sun = line("M12 16.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM12 2.500v2M12 19.500v2M4.500 4.500l1.500 1.500M18 18l1.500 1.500M2.500 12h2M19.500 12h2M4.500 19.500L6 18M18 6l1.500-1.500");
export const Moon = line("M20 14.200A8.200 8.200 0 0 1 9.800 4 8.200 8.200 0 1 0 20 14.200z");
export const Search = line("M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20.500 20.500L16 16");
export const Menu = line("M4 7h16M4 12h16M4 17h16");
export const Copy = line("M9 9h9.500a1.500 1.500 0 0 1 1.500 1.500V19a1.500 1.500 0 0 1-1.500 1.500H9A1.500 1.500 0 0 1 7.500 19v-8.500A1.500 1.500 0 0 1 9 9zM16 6V5a1.500 1.500 0 0 0-1.500-1.500H5A1.500 1.500 0 0 0 3.500 5v9.500A1.500 1.500 0 0 0 5 16");
export const Check = line("M5 12.500l4.500 4.500L19 7.500", 2.2);
export const ArrowRight = line("M5 12h14M13 6l6 6-6 6");
export const ArrowLeft = line("M19 12H5M11 6l-6 6 6 6");
export const ChevronDown = line("M6 9.500l6 6 6-6");
export const List = line("M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01");
/** Half of it is clear and half is full. */
export const Tinting = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
    <circle cx="12" cy="12" r="8.500" />
    <path d="M12 3.500a8.500 8.500 0 0 1 0 17z" fill="currentColor" stroke="none" />
  </svg>
);
export const Lens = line("M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM7.500 12A4.500 4.500 0 0 1 12 7.500");
export const Link = line("M10 14a4 4 0 0 0 5.700 0l3.600-3.600a4 4 0 0 0-5.700-5.700L12.500 5.800M14 10a4 4 0 0 0-5.700 0l-3.600 3.600a4 4 0 0 0 5.700 5.700l1.100-1.100");
export const Heart = line("M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z");
export const Home = line("M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1z");
export const Bell = line("M6 10a6 6 0 1 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10zM10 20h4");
export const User = line("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.6-3.600 3.700-5.500 7.500-5.500s6.900 1.900 7.500 5.500");
export const Play = line("M8 5l11 7-11 7z");
export const Plus = line("M12 5v14M5 12h14", 2);

/** A drop of water with the light in it. */
export function Mark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" fill="none" aria-hidden {...props}>
      <path d="M16 2c5.600 6.300 9.500 11 9.500 16.300A9.500 9.500 0 0 1 16 28a9.500 9.500 0 0 1-9.500-9.700C6.500 13 10.400 8.300 16 2z" fill="currentColor" />
      <path d="M10.500 18.500a5.600 5.600 0 0 0 5 5.300" stroke="var(--site-page)" strokeWidth="2.200" strokeLinecap="round" />
    </svg>
  );
}
