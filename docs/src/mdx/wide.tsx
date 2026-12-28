import { type HTMLAttributes, useLayoutEffect, useRef, useState } from "react";

/**
 * A table that may be wider than the screen. Then it can be reached with the keyboard, to be scrolled with the arrow
 * keys: Safari does not let the keyboard into such a box by itself.
 */
export function Wide({ className = "", children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const box = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useLayoutEffect(() => {
    const node = box.current!;
    const sizes = new ResizeObserver(() => setWide(node.scrollWidth > node.clientWidth + 1));
    sizes.observe(node);
    for (const child of node.children) sizes.observe(child);
    return () => sizes.disconnect();
  }, []);
  return (
    <div ref={box} className={`table ${className}`.trim()} {...(wide && { tabIndex: 0, role: "group", "aria-label": "옆으로 넘겨 보는 표" })} {...props}>
      {children}
    </div>
  );
}
