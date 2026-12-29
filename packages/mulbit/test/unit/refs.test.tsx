import { act, render } from "@testing-library/react";
import { type Ref, type RefCallback, StrictMode } from "react";
import { expect, it, vi } from "vitest";
import { useAttached, useMergedRefs } from "../../src/utils/refs.ts";
import { useOverflowFade } from "../../src/utils/use-overflow-fade.ts";
import { useAnchor, usePopOut } from "../../src/utils/use-pop-out.ts";
import { useTravellingMark } from "../../src/utils/use-travelling-mark.ts";

const popOut = vi.hoisted(() => ({ begun: vi.fn(), ended: vi.fn() }));
vi.mock("../../src/utils/pop-out.ts", () => ({ attachPopOut: (node: Element) => (popOut.begun(node), popOut.ended) }));

function Box({ own, outer, name = "a" }: { own: Ref<HTMLElement>; outer?: Ref<HTMLElement>; name?: string }) {
  return <div key={name} data-testid={name} ref={useMergedRefs<HTMLElement>(outer, own)} />;
}

it("leaves the others alone when one of them is another function in every render", () => {
  const own = vi.fn();
  const calls: string[] = [];
  const inline = (count: number) => (node: HTMLElement | null) => void calls.push(`${count} ${node ? "on" : "off"}`);
  const { rerender, unmount } = render(<Box own={own} outer={inline(1)} />);
  for (const count of [2, 3]) rerender(<Box own={own} outer={inline(count)} />);
  expect(own).toHaveBeenCalledTimes(1);
  expect(calls).toEqual(["1 on", "1 off", "2 on", "2 off", "3 on"]);
  unmount();
  expect(own.mock.calls.map(([node]) => !!node)).toEqual([true, false]);
  expect(calls.at(-1)).toBe("3 off");
});

it("moves all of them to another element, and to a ref that comes later", () => {
  const own = { current: null as HTMLElement | null };
  const first = { current: null as HTMLElement | null };
  const second = { current: null as HTMLElement | null };
  const { rerender, unmount, getByTestId } = render(<Box own={own} outer={first} />, { wrapper: StrictMode });
  expect([own.current, first.current]).toEqual([getByTestId("a"), getByTestId("a")]);
  rerender(<Box own={own} outer={second} />);
  expect([first.current, second.current]).toEqual([null, getByTestId("a")]);
  rerender(<Box own={own} outer={second} name="b" />);
  expect([own.current, second.current]).toEqual([getByTestId("b"), getByTestId("b")]);
  rerender(<Box own={own} name="b" />);
  expect([own.current, second.current]).toEqual([getByTestId("b"), null]);
  unmount();
  expect(own.current).toBeNull();
});

it("takes the clean-up function that a ref returns", () => {
  const back = vi.fn();
  const own = vi.fn(() => back);
  const { unmount } = render(<Box own={own} />);
  unmount();
  expect(own).toHaveBeenCalledTimes(1);
  expect(back).toHaveBeenCalledTimes(1);
});

/** An element with a ref that is another function in every render, as Base UI makes one of an inline ref in `render`. */
const Drawn = ({ use, name = "a" }: { use: () => RefCallback<HTMLElement>; name?: string | undefined }) => {
  const ref = use();
  return <div key={name} data-testid={name} ref={(node) => ref(node)} />;
};

it("keeps what it has attached through every render, until the element is gone or something else is to be attached", async () => {
  const calls: string[] = [];
  const attaches = ["one", "two"].map((what) => (node: HTMLElement) => {
    calls.push(`${what} on ${node.dataset.testid}`);
    return () => void calls.push(`${what} off`);
  });
  const drawn = (what: number, name?: string) => <Drawn use={() => useAttached(attaches[what]!)} name={name} />;
  const { rerender, unmount } = render(drawn(0), { wrapper: StrictMode });
  for (let i = 0; i < 3; i++) rerender(drawn(0));
  await Promise.resolve();
  expect(calls).toEqual(["one on a"]);
  // Nothing is without it in between, nor has both.
  rerender(drawn(1));
  expect(calls.splice(0)).toEqual(["one on a", "one off", "two on a"]);
  rerender(drawn(1, "b"));
  expect(calls.splice(0)).toEqual(["two off", "two on b"]);
  unmount();
  await Promise.resolve();
  expect(calls).toEqual(["two off"]);
});

it.each<[string, () => RefCallback<HTMLElement>]>([
  ["a mark that travels", () => useTravellingMark({ chosen: "b" })],
  ["the way out of a button", () => usePopOut()],
  ["the place of a popup", () => useAnchor().anchorRef],
  ["a row that fades", useOverflowFade],
])("does not begin anew with %s when the page renders", async (_, use) => {
  const ends = [vi.spyOn(MutationObserver.prototype, "disconnect"), vi.spyOn(ResizeObserver.prototype, "disconnect"), popOut.ended];
  const ended = () => ends.some(({ mock }) => mock.calls.length > 0);
  const { rerender, unmount } = render(<Drawn use={use} />);
  // `pop-out.ts` comes a moment later.
  await act(() => new Promise((done) => setTimeout(done, 20)));
  ends.forEach((each) => each.mockClear());
  for (let i = 0; i < 3; i++) rerender(<Drawn use={use} />);
  await Promise.resolve();
  expect(ended()).toBe(false);
  unmount();
  await Promise.resolve();
  expect(ended()).toBe(true);
  vi.restoreAllMocks();
});
