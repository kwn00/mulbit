import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Card, CardBody, CardFooter, CardHeader, CardMedia } from "../../src/components/card/index.ts";
import { expectAccessible } from "./a11y.ts";

it("puts a picture, a heading, text and actions together", async () => {
  const { container } = render(
    <Card className="mine">
      <CardMedia ratio={16 / 9}>
        <img src="/a.webp" alt="바다" />
      </CardMedia>
      <CardHeader title="해 질 녘 산책" description="두 시간쯤 걸어요" trailing={<time>오늘</time>} headingLevel={2} />
      <CardBody>준비물은 편한 신발이에요.</CardBody>
      <CardFooter>
        <button type="button">신청하기</button>
      </CardFooter>
    </Card>,
  );
  const card = container.firstElementChild!;
  expect(card.tagName).toBe("DIV");
  expect(card).toHaveClass("mine", "mulbit-card__root--variant_solid", "mulbit-card__root--padding_medium");
  expect(card).not.toHaveClass("mulbit-glass");
  expect(screen.getByRole("heading", { level: 2, name: "해 질 녘 산책" })).toBeInTheDocument();
  const media = screen.getByRole("img", { name: "바다" }).parentElement!;
  expect(Number(media.style.getPropertyValue("--mulbit-card-media-ratio"))).toBeCloseTo(16 / 9);
  await expectAccessible();
});

it("is glass when asked to be", () => {
  const { container } = render(<Card variant="glass">글</Card>);
  expect(container.firstElementChild).toHaveClass("mulbit-glass", "mulbit-glass--material_regular");
});

it("is a button with `onClick`, and works from the keyboard", async () => {
  const press = vi.fn();
  const ref = { current: null as HTMLDivElement | null };
  render(
    <Card ref={ref} onClick={press}>
      <CardHeader title="열기" />
    </Card>,
  );
  const button = screen.getByRole("button", { name: "열기" });
  expect(button).toHaveAttribute("type", "button");
  expect(ref.current).toBe(button);
  await userEvent.tab();
  expect(button).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(press).toHaveBeenCalledOnce();
  await expectAccessible();
});

it("can be a link", async () => {
  render(
    <Card render={<a href="#trip" />}>
      <CardHeader title="여행" />
    </Card>,
  );
  expect(screen.getByRole("link", { name: "여행" })).toHaveAttribute("href", "#trip");
  await expectAccessible();
});
