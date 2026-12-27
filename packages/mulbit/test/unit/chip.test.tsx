import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { Chip, ChipGroup, ChipGroupItem, ToggleChip } from "../../src/components/chip/index.ts";
import { expectAccessible } from "./a11y.ts";

function Cities() {
  const [cities, setCities] = useState(["서울", "부산", "대구"]);
  return cities.map((city) => (
    <Chip key={city} onRemove={() => setCities(cities.filter((each) => each !== city))}>
      {city}
    </Chip>
  ));
}

it("is a button", async () => {
  const press = vi.fn();
  const ref = { current: null as HTMLButtonElement | null };
  render(
    <Chip ref={ref} className="mine" onClick={press} prefixIcon={<svg />}>
      정렬
    </Chip>,
  );
  const chip = screen.getByRole("button", { name: "정렬" });
  await userEvent.click(chip);
  expect(press).toHaveBeenCalledOnce();
  expect(ref.current).toBe(chip);
  expect(chip).toHaveClass("mine");
  expect(chip).toHaveAttribute("type", "button");
  await expectAccessible();
});

it("is taken away by its button and by the delete key, and the focus goes on to the next one", async () => {
  render(<Cities />);
  expect(screen.queryByRole("button", { name: "서울" })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "서울 지우기" }));
  expect(screen.queryByText("서울")).not.toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole("button", { name: "부산 지우기" })).toHaveFocus());
  await userEvent.keyboard("{ArrowRight}{Delete}");
  expect(screen.queryByText("부산")).not.toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole("button", { name: "대구 지우기" })).toHaveFocus());
  await expectAccessible();
});

it("can be pressed and be removed, as two buttons", async () => {
  const press = vi.fn();
  const remove = vi.fn();
  const ref = { current: null as HTMLButtonElement | null };
  render(
    <Chip ref={ref} className="mine" onClick={press} onRemove={remove}>
      서촌
    </Chip>,
  );
  const body = screen.getByRole("button", { name: "서촌" });
  expect(ref.current).toBe(body);
  expect(body).not.toHaveClass("mine");
  expect(body.parentElement).toHaveClass("mine");
  await userEvent.click(body);
  expect([press.mock.calls.length, remove.mock.calls.length]).toEqual([1, 0]);
  await userEvent.click(screen.getByRole("button", { name: "서촌 지우기" }));
  expect([press.mock.calls.length, remove.mock.calls.length]).toEqual([1, 1]);
  await expectAccessible();
});

it("does nothing when disabled", async () => {
  const remove = vi.fn();
  render(
    <Chip disabled onRemove={remove}>
      서울
    </Chip>,
  );
  await userEvent.click(screen.getByRole("button", { name: "서울 지우기" }));
  expect(remove).not.toHaveBeenCalled();
});

it("is on or off by itself as a ToggleChip", async () => {
  const change = vi.fn();
  render(
    <ToggleChip defaultPressed variant="glass" onPressedChange={change}>
      무료
    </ToggleChip>,
  );
  const chip = screen.getByRole("button", { name: "무료", pressed: true });
  expect(chip).toHaveClass("mulbit-glass--material_neutral");
  await userEvent.click(chip);
  expect(chip).toHaveAttribute("aria-pressed", "false");
  expect(change).toHaveBeenCalledWith(false, expect.anything());
  await expectAccessible();
});

it("has one of a group chosen like a radio button, and hands it to a form", async () => {
  const change = vi.fn();
  const { container } = render(
    <form>
      <ChipGroup aria-label="기간" name="period" defaultValue="all" onValueChange={change}>
        <ChipGroupItem value="all">전체</ChipGroupItem>
        <ChipGroupItem value="day">오늘</ChipGroupItem>
        <ChipGroupItem value="week">이번 주</ChipGroupItem>
      </ChipGroup>
    </form>,
  );
  const form = () => new FormData(container.querySelector("form")!).get("period");
  expect(screen.getByRole("radiogroup", { name: "기간" })).toBeInTheDocument();
  expect(screen.getByRole("radio", { name: "전체" })).toBeChecked();
  expect(form()).toBe("all");
  await userEvent.click(screen.getByRole("radio", { name: "오늘" }));
  expect(change).toHaveBeenLastCalledWith("day", expect.anything());
  expect(form()).toBe("day");
  // Pressing it again does not take it back.
  await userEvent.click(screen.getByRole("radio", { name: "오늘" }));
  expect(screen.getByRole("radio", { name: "오늘" })).toBeChecked();
  expect(change).toHaveBeenCalledOnce();
  await userEvent.keyboard("{ArrowRight}");
  expect(screen.getByRole("radio", { name: "이번 주" })).toBeChecked();
  await expectAccessible();
});

it("has any number of a group chosen with multiple", async () => {
  const change = vi.fn();
  render(
    <ChipGroup aria-label="편의 시설" multiple defaultValue={["wifi"]} onValueChange={change} variant="glass">
      <ChipGroupItem value="park">주차</ChipGroupItem>
      <ChipGroupItem value="wifi">와이파이</ChipGroupItem>
      <ChipGroupItem value="pet" disabled>
        반려동물
      </ChipGroupItem>
    </ChipGroup>,
  );
  expect(screen.getByRole("group", { name: "편의 시설" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "주차", pressed: false }));
  expect(change).toHaveBeenLastCalledWith(["wifi", "park"], expect.anything());
  expect(screen.getByRole("button", { name: "주차" })).toHaveClass("mulbit-glass--material_neutral");
  await userEvent.click(screen.getByRole("button", { name: "와이파이", pressed: true }));
  expect(change).toHaveBeenLastCalledWith(["park"], expect.anything());
  await userEvent.click(screen.getByRole("button", { name: "반려동물" }));
  expect(change).toHaveBeenCalledTimes(2);
  await expectAccessible();
});

it("shows the value it is given when it is controlled", () => {
  const { rerender } = render(
    <ChipGroup aria-label="기간" value={null}>
      <ChipGroupItem value="day">오늘</ChipGroupItem>
    </ChipGroup>,
  );
  expect(screen.getByRole("radio")).not.toBeChecked();
  rerender(
    <ChipGroup aria-label="기간" value="day">
      <ChipGroupItem value="day">오늘</ChipGroupItem>
    </ChipGroup>,
  );
  expect(screen.getByRole("radio")).toBeChecked();
});

it("goes back to its first value with the form around it", async () => {
  const { container } = render(
    <form>
      <ChipGroup aria-label="기간" name="period" defaultValue="all" variant="glass">
        <ChipGroupItem value="all">전체</ChipGroupItem>
        <ChipGroupItem value="day">오늘</ChipGroupItem>
      </ChipGroup>
      <button type="reset">처음으로</button>
    </form>,
  );
  await userEvent.click(screen.getByRole("radio", { name: "오늘" }));
  await userEvent.click(screen.getByRole("button", { name: "처음으로" }));
  await waitFor(() => expect(screen.getByRole("radio", { name: "전체" })).toBeChecked());
  expect(screen.getByRole("radio", { name: "전체" })).toHaveClass("mulbit-glass--material_neutral");
  expect(new FormData(container.querySelector("form")!).get("period")).toBe("all");
});

it("hands the focus on when it goes later too, once the server has agreed", async () => {
  function Later() {
    const [cities, setCities] = useState(["서울", "부산"]);
    return cities.map((city) => (
      <Chip key={city} onRemove={() => setTimeout(() => setCities(cities.filter((each) => each !== city)), 60)}>
        {city}
      </Chip>
    ));
  }
  render(<Later />);
  await userEvent.click(screen.getByRole("button", { name: "서울 지우기" }));
  await waitFor(() => expect(screen.queryByText("서울")).not.toBeInTheDocument());
  await waitFor(() => expect(screen.getByRole("button", { name: "부산 지우기" })).toHaveFocus());
});

it("leaves the focus alone when the last chip of a row goes", async () => {
  function Page() {
    const [there, setThere] = useState(true);
    return (
      <>
        <div>{there && <Chip onRemove={() => setThere(false)}>서울</Chip>}</div>
        <div>
          <button type="button">초기화</button>
        </div>
      </>
    );
  }
  render(<Page />);
  await userEvent.click(screen.getByRole("button", { name: /서울/ }));
  await new Promise((done) => setTimeout(done, 50));
  expect(screen.queryByText("서울")).toBeNull();
  expect(screen.getByRole("button", { name: "초기화" })).not.toHaveFocus();
});
