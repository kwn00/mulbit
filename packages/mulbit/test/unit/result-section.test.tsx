import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { ResultSection } from "../../src/components/result-section/index.ts";
import { expectAccessible } from "./a11y.ts";

it("has a heading, what is said about it, and the way on in the order it is seen", async () => {
  const ref = { current: null as HTMLDivElement | null };
  render(
    <main>
      <h1>검색</h1>
      <ResultSection
        ref={ref}
        className="mine"
        asset={<svg data-testid="asset" />}
        title="결과가 없어요"
        description="다른 낱말로 찾아보세요."
        primaryAction={<ActionButton>지우기</ActionButton>}
        secondaryAction={<ActionButton variant="ghost">돌아가기</ActionButton>}
      />
    </main>,
  );
  expect(screen.getByRole("heading", { level: 2, name: "결과가 없어요" })).toBeInTheDocument();
  expect(ref.current).toHaveClass("mine");
  expect(ref.current).toHaveTextContent("다른 낱말로 찾아보세요.");
  expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["지우기", "돌아가기"]);
  expect(screen.getByTestId("asset").closest("[aria-hidden]")).not.toBeNull();
  await expectAccessible();
});

it("can be another heading, and be announced", () => {
  render(<ResultSection role="alert" size="medium" headingLevel={3} title="불러오지 못했어요" />);
  expect(screen.getByRole("alert")).toContainElement(screen.getByRole("heading", { level: 3 }));
  expect(screen.queryByRole("button")).toBeNull();
});
