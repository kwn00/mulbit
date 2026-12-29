import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { Avatar } from "../../src/components/avatar/index.ts";
import { Select, SelectField } from "../../src/components/select/index.ts";
import { expectAccessible } from "./a11y.ts";

const cities = [
  { value: "seoul", label: "서울" },
  { value: "busan", label: "부산", description: "바다가 있어요" },
  { value: "ulleung", label: "울릉도", disabled: true },
  { value: "jeju", label: "제주", group: "섬" },
];
const closed = () => waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());

it("shows the placeholder, then the label of what was chosen", async () => {
  const change = vi.fn();
  render(<SelectField label="지역" description="배송받을 곳" options={cities} placeholder="지역 선택" onValueChange={change} />);
  const trigger = screen.getByRole("combobox", { name: "지역" });
  expect(trigger).toHaveTextContent("지역 선택");
  expect(trigger).toHaveAccessibleDescription("배송받을 곳");
  await expectAccessible();
  await userEvent.click(trigger);
  expect(await screen.findAllByRole("option")).toHaveLength(4);
  expect(screen.getByRole("group", { name: "섬" })).toBeInTheDocument();
  await expectAccessible();
  await userEvent.click(screen.getByRole("option", { name: /부산/ }));
  expect(change).toHaveBeenCalledExactlyOnceWith("busan", expect.objectContaining({ reason: "item-press" }));
  expect(trigger).toHaveTextContent(/^부산$/);
  await closed();
  expect(trigger).toHaveFocus();
});

it("works with the keyboard and passes over what is disabled", async () => {
  render(<SelectField label="지역" options={cities} defaultValue="busan" />);
  const trigger = screen.getByRole("combobox");
  trigger.focus();
  await userEvent.keyboard("{ArrowDown}");
  await waitFor(() => expect(screen.getByRole("option", { name: /부산/ })).toHaveFocus());
  expect(screen.getByRole("option", { name: "울릉도" })).toHaveAttribute("aria-disabled", "true");
  await userEvent.keyboard("{End}{Enter}");
  expect(trigger).toHaveTextContent("제주");
  await closed();
  await userEvent.keyboard("{ArrowDown}");
  await screen.findByRole("listbox");
  await userEvent.keyboard("{Escape}");
  await closed();
  expect(trigger).toHaveTextContent("제주");
  expect(trigger).toHaveFocus();
});

it("keeps to its value when it is controlled", async () => {
  function Refuses() {
    const [value] = useState("seoul");
    return <SelectField label="지역" options={cities} value={value} />;
  }
  render(<Refuses />);
  await userEvent.click(screen.getByRole("combobox"));
  await userEvent.click(await screen.findByRole("option", { name: "제주" }));
  expect(screen.getByRole("combobox")).toHaveTextContent("서울");
});

it("knows an option of its own for none, which is not a placeholder", () => {
  render(
    <>
      <SelectField label="반복" placeholder="선택" options={[{ value: "", label: "반복 안 함" }, ...cities]} />
      <Select.Root items={[{ value: null, label: "없음" }]}>
        <Select.Trigger aria-label="알림" placeholder="선택" />
      </Select.Root>
      <SelectField label="지역" placeholder="지역 선택" options={cities} />
    </>,
  );
  const [plan, alarm, city] = screen.getAllByRole("combobox");
  expect(plan).toHaveTextContent("반복 안 함");
  expect(alarm).toHaveTextContent("없음");
  for (const each of [plan, alarm]) expect(each!.querySelector(".mulbit-select__placeholder")).toBeNull();
  expect(city!.querySelector(".mulbit-select__placeholder")).toHaveTextContent("지역 선택");
});

it("shows the placeholder while its value has no option, or its own label is nothing", () => {
  const { rerender } = render(<SelectField label="지역" placeholder="지역 선택" options={[]} defaultValue="seoul" />);
  expect(screen.getByRole("combobox")).toHaveTextContent("지역 선택");
  rerender(<SelectField label="지역" placeholder="지역 선택" options={cities} defaultValue="seoul" />);
  expect(screen.getByRole("combobox")).toHaveTextContent("서울");
  rerender(
    <Select.Root items={cities} multiple>
      <Select.Trigger aria-label="지역" placeholder="여러 곳 선택">
        {(value: string[]) => value.length > 0 && `${value.length}곳`}
      </Select.Trigger>
    </Select.Root>,
  );
  expect(screen.getByRole("combobox")).toHaveTextContent("여러 곳 선택");
});

it("finds an option by the letters of a Korean keyboard", async () => {
  const down = vi.fn();
  render(
    <Select.Root items={cities} defaultValue="busan">
      <Select.Trigger aria-label="지역" />
      <Select.Content onKeyDownCapture={down}>
        {cities.map(({ value, label, disabled }) => (
          <Select.Item key={value} value={value} disabled={disabled}>
            {label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>,
  );
  screen.getByRole("combobox").focus();
  await userEvent.keyboard("{ArrowDown}");
  await waitFor(() => expect(screen.getByRole("option", { name: "부산" })).toHaveFocus());
  fireEvent.keyDown(document.activeElement!, { key: "ㅈ" });
  expect(down).toHaveBeenCalled();
  expect(screen.getByRole("option", { name: "제주" })).toHaveFocus();
  expect(screen.getByRole("option", { name: "제주" })).toHaveAttribute("data-highlighted");
  // Not the island that cannot be chosen.
  fireEvent.keyDown(document.activeElement!, { key: "ㅇ" });
  expect(screen.getByRole("option", { name: "제주" })).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(screen.getByRole("combobox")).toHaveTextContent("제주");
});

it("can belong to a form somewhere else on the page", async () => {
  render(
    <>
      <form id="order">
        <button type="reset">처음으로</button>
      </form>
      <SelectField form="order" label="지역" name="city" options={cities} defaultValue="seoul" />
    </>,
  );
  const value = () => new FormData(document.querySelector("form")!).get("city");
  expect(value()).toBe("seoul");
  await userEvent.click(screen.getByRole("combobox"));
  await userEvent.click(await screen.findByRole("option", { name: "제주" }));
  expect(value()).toBe("jeju");
  await closed();
  await userEvent.click(screen.getByRole("button", { name: "처음으로" }));
  expect(value()).toBe("seoul");
});

it("is part of a form and goes back to its first value", async () => {
  render(
    <form>
      <SelectField label="지역" name="city" options={cities} defaultValue="seoul" />
      <button type="reset">처음으로</button>
    </form>,
  );
  const value = () => new FormData(document.querySelector("form")!).get("city");
  await userEvent.click(screen.getByRole("combobox"));
  await userEvent.click(await screen.findByRole("option", { name: "제주" }));
  expect(value()).toBe("jeju");
  await closed();
  await userEvent.click(screen.getByRole("button", { name: "처음으로" }));
  expect(value()).toBe("seoul");
  expect(screen.getByRole("combobox")).toHaveTextContent("서울");
});

it("shows an error, and says so when there is nothing to choose", async () => {
  render(<SelectField label="지역" options={[]} errorMessage="골라주세요" />);
  const trigger = screen.getByRole("combobox");
  expect(trigger).toHaveAttribute("aria-invalid", "true");
  expect(trigger).toHaveAccessibleDescription("골라주세요");
  await userEvent.click(trigger);
  expect(await screen.findByText("결과가 없어요")).toBeInTheDocument();
});

it("can be put together from its parts, for more than one choice", async () => {
  const ref = { current: null as HTMLButtonElement | null };
  const change = vi.fn();
  render(
    <Select.Root items={cities} multiple defaultValue={["seoul"]} onValueChange={change}>
      <Select.Trigger ref={ref} aria-label="지역" className="mine" size="medium">
        {(value: string[]) => `${value.length}곳`}
      </Select.Trigger>
      <Select.Content className="list">
        <Select.Group label="도시">
          <Select.Item value="seoul">서울</Select.Item>
          <Select.Item value="busan">부산</Select.Item>
        </Select.Group>
      </Select.Content>
    </Select.Root>,
  );
  expect(ref.current).toBe(screen.getByRole("combobox", { name: "지역" }));
  expect(ref.current).toHaveClass("mine", "mulbit-select__trigger--size_medium");
  await userEvent.click(ref.current!);
  await userEvent.click(await screen.findByRole("option", { name: "부산" }));
  expect(change).toHaveBeenLastCalledWith(["seoul", "busan"], expect.anything());
  expect(ref.current).toHaveTextContent("2곳");
  expect(screen.getByRole("listbox").parentElement).toHaveClass("list", "mulbit-glass");
});

it("does not send an option that has been taken away, and waits for one that is still to come", () => {
  const field = (options: { value: string; label: string }[]) => (
    <form data-testid="form">
      <SelectField label="도시" name="city" defaultValue="b" options={options} />
    </form>
  );
  const sent = () => new FormData(screen.getByTestId<HTMLFormElement>("form")).get("city");
  const all = [
    { value: "a", label: "서울" },
    { value: "b", label: "부산" },
  ];
  const { rerender } = render(field([]));
  expect(sent()).toBe("b");
  rerender(field(all));
  expect(sent()).toBe("b");
  rerender(field(all.slice(0, 1)));
  expect(sent()).toBeFalsy();
});

const options = (...names: string[]) => names.map((name) => ({ value: name, label: name }));
/** Opens a list and closes it again. From then on it stays in the page, and Base UI has an eye on what is in it. */
const lookInto = async (trigger: HTMLElement) => {
  await userEvent.click(trigger);
  await screen.findByRole("listbox");
  await userEvent.keyboard("{Escape}");
  await closed();
};

it.each([false, true])("stays empty when the options change with it, also with its first value among them (looked into: %s)", async (looked) => {
  const change = vi.fn();
  function Places() {
    const [city, setCity] = useState("서울");
    const [district, setDistrict] = useState("중구");
    return (
      <>
        <button onClick={() => (setCity("부산"), setDistrict(""))}>부산으로</button>
        <SelectField
          label="구"
          placeholder="선택"
          options={city === "서울" ? options("강남구", "마포구", "중구") : options("동래구", "중구")}
          value={district}
          onValueChange={(next, details) => {
            change(next, details);
            setDistrict(next);
          }}
        />
      </>
    );
  }
  render(<Places />);
  const trigger = screen.getByRole("combobox");
  if (looked) await lookInto(trigger);
  await userEvent.click(screen.getByRole("button", { name: "부산으로" }));
  expect(trigger).toHaveTextContent("선택");
  expect(change).not.toHaveBeenCalled();
});

it.each([false, true])("waits for its option while the list is loaded again, and is emptied when that does not come back (looked into: %s)", async (looked) => {
  const change = vi.fn();
  const field = (names: string[]) => (
    <form data-testid="form">
      <SelectField label="구" name="district" placeholder="선택" defaultValue="강남구" options={options(...names)} onValueChange={change} />
    </form>
  );
  const sent = () => new FormData(screen.getByTestId<HTMLFormElement>("form")).get("district");
  const { rerender } = render(field(["강남구", "마포구", "중구"]));
  const trigger = screen.getByRole("combobox");
  await userEvent.click(trigger);
  await userEvent.click(await screen.findByRole("option", { name: "중구" }));
  await closed();
  if (looked) await lookInto(trigger);
  change.mockClear();
  rerender(field([]));
  expect(sent()).toBe("중구");
  rerender(field(["강남구", "마포구", "중구"]));
  expect(trigger).toHaveTextContent("중구");
  expect(change).not.toHaveBeenCalled();
  // Neither the first value there was nor any other takes its place.
  rerender(field(["강남구", "마포구"]));
  expect(trigger).toHaveTextContent("선택");
  expect(sent()).toBe("");
  expect(change).toHaveBeenCalledExactlyOnceWith("", expect.objectContaining({ reason: "none" }));
  rerender(field(["강남구"]));
  expect(change).toHaveBeenCalledOnce();
});

it.each([false, true])("does not go back to a first value whose option has been taken away (another one chosen in between: %s)", async (between) => {
  const field = (names: string[]) => (
    <form data-testid="form">
      <SelectField label="구" name="district" placeholder="선택" required defaultValue="마포구" options={options(...names)} />
      <button type="reset">처음으로</button>
    </form>
  );
  const form = () => screen.getByTestId<HTMLFormElement>("form");
  const { rerender } = render(field(["강남구", "마포구"]));
  const trigger = screen.getByRole("combobox");
  rerender(field(["동래구", "해운대구"]));
  if (between) {
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("option", { name: "해운대구" }));
    await closed();
    expect(new FormData(form()).get("district")).toBe("해운대구");
  }
  await userEvent.click(screen.getByRole("button", { name: "처음으로" }));
  expect(trigger).toHaveTextContent("선택");
  expect(new FormData(form()).get("district")).toBe("");
  expect(form().checkValidity()).toBe(false);
});

it("waits for the options of a value that the page sets again, and that has had one before", () => {
  const change = vi.fn();
  const field = (value: string, names: string[]) => <SelectField label="구" placeholder="선택" value={value} options={options(...names)} onValueChange={change} />;
  const { rerender } = render(field("마포구", ["강남구", "마포구"]));
  rerender(field("동래구", ["동래구", "해운대구"]));
  // Back in the first city, whose list is still on its way.
  rerender(field("마포구", ["동래구", "해운대구"]));
  expect(change).not.toHaveBeenCalled();
  rerender(field("마포구", ["강남구", "마포구"]));
  expect(screen.getByRole("combobox")).toHaveTextContent("마포구");
  // A page that does not follow is told once.
  rerender(field("마포구", ["강남구"]));
  rerender(field("마포구", ["강남구", "중구"]));
  expect(change).toHaveBeenCalledExactlyOnceWith("", expect.anything());
});

it("still takes a letter for a choice on the closed trigger, while its value has no option", async () => {
  const change = vi.fn();
  render(<SelectField label="도시" options={options("Busan", "Seoul")} defaultValue="Jeju" onValueChange={change} />);
  screen.getByRole("combobox").focus();
  await waitFor(() => expect(document.querySelectorAll("[role=option]")).toHaveLength(2));
  await userEvent.keyboard("s");
  expect(change).toHaveBeenCalledExactlyOnceWith("Seoul", expect.anything());
  expect(screen.getByRole("combobox")).toHaveTextContent("Seoul");
});

it("finds an option by its name and not by the letters in its icon", async () => {
  const people = ["박하늘", "김가람", "김여울"].map((name) => ({ value: name, label: name, prefixIcon: <Avatar fallback={name[0]} /> }));
  render(<SelectField label="담당자" options={people} />);
  screen.getByRole("combobox").focus();
  await userEvent.keyboard("{ArrowDown}");
  await waitFor(() => expect(screen.getAllByRole("option")).toContain(document.activeElement));
  for (const key of "ㄱㅇㅇ") fireEvent.keyDown(document.activeElement!, { key });
  expect(screen.getByRole("option", { name: "김여울" })).toHaveFocus();
});

it("says when keys have marked the row, and not a pointer", async () => {
  const heard = vi.fn();
  render(
    <Select.Root items={cities} defaultValue="busan" onItemHighlighted={heard}>
      <Select.Trigger aria-label="지역" />
      <Select.Content>
        {cities.map(({ value, label }) => (
          <Select.Item key={value} value={value}>
            {label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>,
  );
  const trigger = screen.getByRole("combobox");
  const list = () => screen.findByRole("listbox");
  await userEvent.click(trigger);
  expect(await list()).not.toHaveAttribute("data-by-keys");
  await waitFor(() => expect(screen.getByRole("option", { name: "부산" })).toHaveFocus());
  await userEvent.keyboard("{ArrowUp}");
  expect(await list()).toHaveAttribute("data-by-keys");
  expect(heard).toHaveBeenLastCalledWith("seoul", expect.anything());
  await userEvent.hover(screen.getByRole("option", { name: "제주" }));
  expect(await list()).not.toHaveAttribute("data-by-keys");
  fireEvent.keyDown(document.activeElement!, { key: "ㅅ" });
  expect(screen.getByRole("option", { name: "서울" })).toHaveFocus();
  expect(await list()).toHaveAttribute("data-by-keys");
  await userEvent.keyboard("{Escape}");
  await closed();
  await userEvent.click(trigger);
  expect(await list()).not.toHaveAttribute("data-by-keys");
  await userEvent.keyboard("{Escape}");
  await closed();
  await userEvent.keyboard("{Enter}");
  expect(await list()).toHaveAttribute("data-by-keys");
});

it("forgets the keys that were pressed before, where the page opens the list", async () => {
  const done = vi.fn();
  function Places() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>고르기</button>
        <Select.Root items={cities} defaultValue="busan" open={open} onOpenChange={setOpen} onOpenChangeComplete={done}>
          <Select.Trigger aria-label="지역" />
          <Select.Content>
            {cities.map(({ value, label }) => (
              <Select.Item key={value} value={value}>
                {label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </>
    );
  }
  render(<Places />);
  const trigger = screen.getByRole("combobox");
  const list = () => screen.findByRole("listbox");
  const opened = async () => {
    await userEvent.click(screen.getByRole("button", { name: "고르기" }));
    expect(await list()).not.toHaveAttribute("data-by-keys");
  };
  // One that opens nothing.
  trigger.focus();
  await userEvent.keyboard("{Tab}");
  await opened();
  // And those that have marked a row the last time.
  await userEvent.keyboard("{ArrowDown}");
  expect(await list()).toHaveAttribute("data-by-keys");
  await userEvent.keyboard("{Escape}");
  await closed();
  expect(done).toHaveBeenLastCalledWith(false);
  await opened();
});
