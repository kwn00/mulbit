import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Avatar, AvatarGroup } from "../../src/components/avatar/index.ts";
import { expectAccessible } from "./a11y.ts";

afterEach(() => vi.useRealTimers());

it("is a picture with a name, whether or not there is one", async () => {
  const { container } = render(
    <>
      <Avatar alt="이서연" fallback="서연" />
      <Avatar alt="하늘" src="/a.webp" />
      <Avatar className="nameless" />
    </>,
  );
  expect(screen.getByRole("img", { name: "이서연" })).toHaveTextContent("서연");
  expect(screen.getByRole("img", { name: "하늘" })).toBeInTheDocument();
  expect(container.querySelector(".nameless > span")).toHaveAttribute("aria-hidden", "true");
  expect(container.querySelector(".nameless svg")).toBeInTheDocument();
  await expectAccessible();
});

it("waits a little for the picture and then shows something in its place", () => {
  vi.useFakeTimers();
  const { container } = render(<Avatar alt="하늘" src="/a.webp" fallback="하" />);
  const frame = screen.getByRole("img", { name: "하늘" });
  const image = container.querySelector("img")!;
  expect(frame).toHaveTextContent("");
  act(() => void vi.advanceTimersByTime(500));
  expect(frame).toHaveTextContent("하");
  expect(image).toHaveAttribute("data-loading");
  fireEvent.load(image);
  expect(frame).toHaveTextContent("");
  expect(image).not.toHaveAttribute("data-loading");
});

it("falls back when the picture fails", () => {
  vi.useFakeTimers();
  const { container } = render(<Avatar alt="하늘" src="/a.webp" fallback="하" />);
  fireEvent.error(container.querySelector("img")!);
  act(() => void vi.advanceTimersByTime(500));
  expect(screen.getByRole("img", { name: "하늘" })).toHaveTextContent("하");
});

it("passes on its ref, class name, style and element, and shows its badge", async () => {
  const ref = { current: null as HTMLSpanElement | null };
  render(
    <Avatar
      ref={ref}
      render={<button type="button" />}
      className="mine"
      style={{ marginTop: 3 }}
      alt="이서연"
      size="large"
      shape="squircle"
      badge={<span role="img" aria-label="접속 중" />}
    />,
  );
  expect(ref.current).toBe(screen.getByRole("button", { name: /이서연/ }));
  expect(ref.current).toHaveClass("mine", "mulbit-avatar__root--size_large", "mulbit-avatar__root--shape_squircle");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
  expect(ref.current!.querySelector("[aria-label='접속 중']")).toBeInTheDocument();
});

it("groups avatars in one size and counts the ones left out", async () => {
  const people = ["가람", "나무", "다온", "라온"].map((name) => <Avatar key={name} alt={name} size="large" badge={<i />} />);
  const { rerender } = render(
    <AvatarGroup size="small" max={2} aria-label="참여자 4명">
      {people}
    </AvatarGroup>,
  );
  const group = screen.getByRole("group", { name: "참여자 4명" });
  expect(screen.getAllByRole("img").map((each) => each.getAttribute("aria-label"))).toEqual(["가람", "나무"]);
  expect(group.firstElementChild).toHaveClass("mulbit-avatar__root--size_small");
  expect(group.querySelector("i")).toBeNull();
  expect(screen.getByText("+2")).toBeInTheDocument();
  await expectAccessible();
  rerender(<AvatarGroup total={120}>{people}</AvatarGroup>);
  expect(screen.getByText("+116")).toBeInTheDocument();
  rerender(<AvatarGroup max={4}>{people}</AvatarGroup>);
  expect(screen.queryByText(/^\+/)).toBeNull();
});
