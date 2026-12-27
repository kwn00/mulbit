import { render } from "@testing-library/react";
import { type Ref, StrictMode } from "react";
import { expect, it, vi } from "vitest";
import { useMergedRefs } from "../../src/utils/refs.ts";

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
