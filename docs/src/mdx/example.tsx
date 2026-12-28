import { type ComponentType, lazy, Suspense, useEffect, useRef, useState } from "react";
import { SegmentedControl, SegmentedControlItem } from "@mulbit/react";
import { CopyButton } from "./copy.tsx";
import { Backdrops, Stage, type StageProps } from "./stage.tsx";

const modules = import.meta.glob<{ default: ComponentType }>("../../examples/**/*.tsx");
const codes = import.meta.glob<{ default: { text: string; html: string } }>("../../examples/**/*.tsx", { query: "?code" });

const cache = new Map<string, ComponentType>();
/** The example of that name, loaded once. */
export function exampleOf(name: string): ComponentType {
  let known = cache.get(name);
  if (!known) {
    const load = modules[`../../examples/${name}.tsx`];
    if (!load) throw new Error(`There is no example "${name}"`);
    known = lazy(load);
    cache.set(name, known);
  }
  return known;
}

/** Whether something has come near the screen yet. Examples are not run before that. */
export function useNear<T extends Element>(margin = "300px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current || near) return;
    const sight = new IntersectionObserver((records) => records.some((record) => record.isIntersecting) && setNear(true), { rootMargin: margin });
    sight.observe(ref.current);
    return () => sight.disconnect();
  }, [near, margin]);
  return [ref, near] as const;
}

export interface ExampleProps extends Pick<StageProps, "bg" | "height" | "align" | "padding"> {
  /** `switch/preview` is `examples/switch/preview.tsx`. */
  name: string;
}

/** A running example and the file it is, side by side. Both stay mounted, so that nothing is lost by looking at the code. */
export function Example({ name, ...stage }: ExampleProps) {
  const [view, setView] = useState("preview");
  const [code, setCode] = useState<{ text: string; html: string }>();
  const [ref, near] = useNear<HTMLElement>();
  useEffect(() => {
    if (near) void codes[`../../examples/${name}.tsx`]?.().then((module) => setCode(module.default));
  }, [near, name]);
  const Shown = exampleOf(name);
  return (
    <figure className="example" ref={ref}>
      <div className="example-head">
        <SegmentedControl size="small" value={view} onValueChange={setView} aria-label="보기">
          <SegmentedControlItem value="preview">미리보기</SegmentedControlItem>
          <SegmentedControlItem value="code">코드</SegmentedControlItem>
        </SegmentedControl>
        {view === "preview" ? <Backdrops fallback={stage.bg ?? "dawn"} /> : code && <CopyButton text={() => code.text} />}
      </div>
      <div hidden={view !== "preview"}>
        <Stage {...stage}>
          {near && (
            <Suspense fallback={null}>
              <Shown />
            </Suspense>
          )}
        </Stage>
      </div>
      <div hidden={view !== "code"} className="example-code" dangerouslySetInnerHTML={code && { __html: code.html }} />
    </figure>
  );
}
