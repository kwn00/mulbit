import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { TopNavigation } from "../../src/components/top-navigation/index.ts";
import { enLabels, LabelsProvider } from "../../src/labels.tsx";
import { expectAccessible } from "./a11y.ts";

it("has a heading between its buttons", async () => {
  const back = vi.fn();
  render(
    <TopNavigation.Root
      title="동네 산책"
      subtitle="사진 24장"
      leading={<TopNavigation.BackButton onClick={back} />}
      trailing={<TopNavigation.IconButton icon={<svg />} aria-label="공유하기" />}
    />,
  );
  expect(screen.getByRole("banner")).toHaveTextContent("동네 산책사진 24장");
  expect(screen.getByRole("heading", { level: 1, name: "동네 산책" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "뒤로" }));
  expect(back).toHaveBeenCalledOnce();
  expect(screen.getByRole("button", { name: "공유하기" })).toHaveAttribute("type", "button");
  await expectAccessible();
});

it("takes another level, and names its button in the language of the labels", () => {
  render(
    <LabelsProvider labels={enLabels}>
      <TopNavigation.Root title="Walks" headingLevel={2} leading={<TopNavigation.BackButton render={<a href="#up" />} />} />
    </LabelsProvider>,
  );
  expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Walks");
  expect(screen.getByRole("link", { name: "Back" })).not.toHaveAttribute("type");
});

it("passes on its ref, class name and style", () => {
  const ref = { current: null as HTMLElement | null };
  render(<TopNavigation.Root ref={ref} title="설정" className="mine" style={{ marginTop: 3 }} />);
  expect(ref.current).toBe(screen.getByRole("banner"));
  expect(ref.current).toHaveClass("mine", "mulbit-top-navigation__root--position_sticky");
  expect(ref.current).toHaveStyle({ marginTop: "3px" });
});

it("has links that cannot be followed when disabled", async () => {
  const back = vi.fn();
  render(<TopNavigation.Root title="설정" leading={<TopNavigation.BackButton disabled onClick={back} render={<a href="#up" />} />} />);
  const link = screen.getByRole("link", { name: "뒤로" });
  expect(link).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(link);
  expect(back).not.toHaveBeenCalled();
});
