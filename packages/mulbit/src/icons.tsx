import { type ComponentPropsWithoutRef, forwardRef } from "react";

/** The few icons the components bring along. Every one can be replaced through a prop. */
const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

type IconProps = ComponentPropsWithoutRef<"svg">;
/** They take a ref, as Base UI hands one to what it draws with `render`. */
const line = (d: string) =>
  forwardRef<SVGSVGElement, IconProps>(function LineIcon(props, ref) {
    return (
      <svg {...stroke} {...props} ref={ref}>
        <path d={d} />
      </svg>
    );
  });

export const CloseIcon = /* @__PURE__ */ line("M6 6l12 12M18 6L6 18");
export const CheckIcon = /* @__PURE__ */ line("M5 12.5l4.5 4.5L19 7.5");
export const MinusIcon = /* @__PURE__ */ line("M5 12h14");
export const PlusIcon = /* @__PURE__ */ line("M12 5v14M5 12h14");
export const ChevronDownIcon = /* @__PURE__ */ line("M6 9.5l6 6 6-6");
export const ChevronRightIcon = /* @__PURE__ */ line("M9.5 6l6 6-6 6");
export const ChevronLeftIcon = /* @__PURE__ */ line("M14.5 6l-6 6 6 6");
export const ChevronUpDownIcon = /* @__PURE__ */ line("M8 9.5l4-4 4 4M8 14.5l4 4 4-4");
export const ArrowLeftIcon = /* @__PURE__ */ line("M19 12H5M11 6l-6 6 6 6");
export const CalendarIcon = /* @__PURE__ */ line("M7 5.500h10a3 3 0 0 1 3 3V17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8.500a3 3 0 0 1 3-3zM8 3.500v4M16 3.500v4M4 11h16");
export const SearchIcon = /* @__PURE__ */ line("M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8");
/** A window with a column at its side. */
export const SidebarIcon = /* @__PURE__ */ line("M7 4.5h10a3.500 3.500 0 0 1 3.500 3.500v8a3.500 3.500 0 0 1-3.500 3.500H7A3.500 3.500 0 0 1 3.500 16V8A3.500 3.500 0 0 1 7 4.500zM9.500 4.500v15");
/** Three dots, drawn as very short lines. */
export const MoreIcon = (props: IconProps) => (
  <svg {...stroke} strokeWidth={3.4} {...props}>
    <path d="M5 12h.01M12 12h.01M19 12h.01" />
  </svg>
);

const solid = (d: string) =>
  function SolidIcon(props: IconProps) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden focusable={false} {...props}>
        <path d={d} />
      </svg>
    );
  };

const disc = "M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19z";
export const ClearIcon = /* @__PURE__ */ solid(`${disc}M8.6 7.5L12 10.9l3.4-3.4 1.1 1.1L13.1 12l3.4 3.4-1.1 1.1L12 13.1l-3.4 3.4-1.1-1.1L10.9 12 7.5 8.6z`);
export const CheckCircleIcon = /* @__PURE__ */ solid(`${disc}M10.7 16.2l-3.6-3.6 1.3-1.3 2.3 2.3 5-5L17 9.900z`);
export const InfoCircleIcon = /* @__PURE__ */ solid(`${disc}M11 10.500h2v6h-2zM11 7.200h2v2h-2z`);
export const AlertCircleIcon = /* @__PURE__ */ solid(`${disc}M11 7h2v6.200h-2zM11 14.800h2v2h-2z`);
export const WarningIcon = /* @__PURE__ */ solid("M12 2.800c.7 0 1.300.4 1.600 1l8 14.500c.7 1.200-.2 2.700-1.600 2.700H4c-1.400 0-2.300-1.500-1.600-2.700l8-14.500c.3-.6.9-1 1.600-1zM11 9h2v5.200h-2zM11 15.800h2v2h-2z");
export const UserIcon = /* @__PURE__ */ solid("M12 12.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM3.500 20.500c0-3.600 3.800-6 8.500-6s8.500 2.400 8.500 6z");
