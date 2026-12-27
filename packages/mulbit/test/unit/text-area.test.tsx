import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { TextArea } from "../../src/components/text-area/index.ts";
import { expectAccessible } from "./a11y.ts";

afterEach(() => vi.unstubAllGlobals());

it("is named by its label and calls back with the text", async () => {
  const change = vi.fn();
  render(<TextArea label="후기" id="review" description="솔직하게 적어주세요" required onValueChange={change} />);
  const area = screen.getByRole("textbox", { name: "후기" });
  expect(area.tagName).toBe("TEXTAREA");
  expect(area).toHaveAttribute("id", "review");
  expect(area).toHaveAttribute("rows", "3");
  expect(area).toBeRequired();
  expect(area).toHaveAccessibleDescription("솔직하게 적어주세요");
  await userEvent.type(area, "좋{Enter}아요");
  expect(change).toHaveBeenLastCalledWith("좋\n아요", expect.anything());
  await expectAccessible();
});

it("counts and marks what is too long", async () => {
  render(<TextArea label="후기" maxCount={3} />);
  await userEvent.type(screen.getByRole("textbox"), "가나다라");
  expect(screen.getByText("4/3")).toBeInTheDocument();
  expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
});

it("is part of a form and goes back to its first text", async () => {
  render(
    <form>
      <TextArea label="후기" name="review" defaultValue="좋아요" />
      <button type="reset">처음으로</button>
    </form>,
  );
  const value = () => new FormData(document.querySelector("form")!).get("review");
  await userEvent.type(screen.getByRole("textbox"), "!");
  expect(value()).toBe("좋아요!");
  await userEvent.click(screen.getByRole("button"));
  expect(value()).toBe("좋아요");
});

it("measures itself where the browser cannot fit it to its text", async () => {
  vi.stubGlobal("CSS", { supports: () => false });
  const height = vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockReturnValue(124);
  const { rerender } = render(<TextArea label="후기" />);
  expect(screen.getByRole("textbox")).toHaveStyle({ height: "124px" });
  height.mockReturnValue(148);
  await userEvent.type(screen.getByRole("textbox"), "가");
  expect(screen.getByRole("textbox")).toHaveStyle({ height: "148px" });
  rerender(<TextArea label="후기" autoResize={false} />);
  expect(screen.getByRole("textbox").style.height).toBe("");
  height.mockRestore();
});

it("passes on its ref, class name and rows", () => {
  const ref = { current: null as HTMLTextAreaElement | null };
  render(<TextArea ref={ref} aria-label="메모" minRows={2} maxRows={6} className="mine" />);
  expect(ref.current).toBe(screen.getByRole("textbox", { name: "메모" }));
  expect(ref.current!.closest(".mine")).toHaveClass("mulbit-field__root");
  expect(ref.current!.style.getPropertyValue("--mulbit-text-area-max-rows")).toBe("6");
});
