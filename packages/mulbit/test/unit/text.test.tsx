import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Text } from "../../src/components/text/index.ts";
import { expectAccessible } from "./a11y.ts";

it("is a span of the default step and colour", () => {
  render(<Text>물빛</Text>);
  const text = screen.getByText("물빛");
  expect(text.tagName).toBe("SPAN");
  expect(text).toHaveClass("mulbit-text", "mulbit-text--textStyle_t5", "mulbit-text--tone_neutral");
});

it("takes a tag that says what it is, whatever it looks like", async () => {
  render(
    <>
      <Text as="h2" textStyle="t4" tone="critical">
        날씨
      </Text>
      <Text as="label" htmlFor="name">
        이름
      </Text>
      <input id="name" />
      <Text render={<time dateTime="2026-12-27" />}>오늘</Text>
    </>,
  );
  expect(screen.getByRole("heading", { level: 2, name: "날씨" })).toHaveClass("mulbit-text--textStyle_t4", "mulbit-text--tone_critical");
  expect(screen.getByLabelText("이름")).toHaveAttribute("id", "name");
  expect(screen.getByText("오늘")).toHaveAttribute("datetime", "2026-12-27");
  await expectAccessible();
});

it("cuts off after one line or after several, and keeps the style it is given", () => {
  render(
    <>
      <Text maxLines={1}>하나</Text>
      <Text maxLines={3} style={{ marginTop: 3 }}>
        셋
      </Text>
    </>,
  );
  expect(screen.getByText("하나")).toHaveClass("mulbit-text--clamp_single");
  const three = screen.getByText("셋");
  expect(three).toHaveClass("mulbit-text--clamp_multi");
  expect(three.style.getPropertyValue("--mulbit-text-lines")).toBe("3");
  expect(three).toHaveStyle({ marginTop: "3px" });
});

it("passes on its ref, class name and attributes, and none of its own props", () => {
  const ref = { current: null as HTMLElement | null };
  render(
    <Text ref={ref} className="mine" id="t" weight="bold" align="center">
      글
    </Text>,
  );
  expect(ref.current).toBe(screen.getByText("글"));
  expect(ref.current).toHaveClass("mine", "mulbit-text--weight_bold", "mulbit-text--align_center");
  expect(ref.current!.getAttributeNames().sort()).toEqual(["class", "id"]);
});
