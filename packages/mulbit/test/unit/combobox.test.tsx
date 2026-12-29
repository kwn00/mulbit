import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { Combobox, ComboboxField, type ComboboxOption } from "../../src/components/combobox/index.ts";
import { expectAccessible } from "./a11y.ts";

const cities = [
  { value: "seoul", label: "서울" },
  { value: "seogwipo", label: "서귀포", description: "바다가 있어요" },
  { value: "busan", label: "부산", keywords: ["Busan"] },
  { value: "ulleung", label: "울릉도", disabled: true, group: "섬" },
  { value: "jeju", label: "제주", group: "섬" },
];
const input = () => screen.getByRole<HTMLInputElement>("combobox");
const shown = () => screen.queryAllByRole("option").map((option) => option.textContent);
const marked = () => screen.queryAllByRole("option").find((option) => option.hasAttribute("data-highlighted"))?.textContent;
const closed = () => waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
/** What the browser does while a syllable is being written: the text is there already, and more keys may change it. */
const compose = (text: string) => fireEvent.input(input(), { target: { value: text }, isComposing: true, inputType: "insertCompositionText" });

it("finds an option by what is typed and writes its label", async () => {
  const change = vi.fn();
  render(<ComboboxField label="도시" description="배송받을 곳" options={cities} placeholder="도시 검색" onValueChange={change} />);
  expect(input()).toHaveAccessibleName("도시");
  expect(input()).toHaveAccessibleDescription("배송받을 곳");
  expect(input()).toHaveAttribute("placeholder", "도시 검색");
  expect(screen.getByRole("button")).toHaveAccessibleName("목록 열기");
  await expectAccessible();
  await userEvent.click(input());
  await screen.findByRole("listbox");
  expect(shown()).toEqual(["서울", "서귀포바다가 있어요", "부산", "울릉도", "제주"]);
  expect(screen.getByRole("group", { name: "섬" })).toBeInTheDocument();
  await expectAccessible();
  await userEvent.keyboard("bus");
  expect(shown()).toEqual(["부산"]);
  expect(marked()).toBe("부산");
  await userEvent.keyboard("{Enter}");
  expect(change).toHaveBeenCalledExactlyOnceWith("busan", expect.objectContaining({ reason: "item-press" }));
  await closed();
  expect(input()).toHaveValue("부산");
  expect(input()).toHaveFocus();
});

it("searches while a Korean syllable is still being written", async () => {
  const asked = vi.fn();
  const heard = vi.fn();
  render(<ComboboxField label="도시" options={cities} onQueryChange={asked} onCompositionStart={heard} />);
  await userEvent.click(input());
  await screen.findByRole("listbox");
  fireEvent.compositionStart(input());
  expect(heard).toHaveBeenCalledOnce();
  compose("ㅅ");
  expect(shown()).toEqual(["서울", "서귀포바다가 있어요", "부산"]);
  compose("서");
  expect(shown()).toEqual(["서울", "서귀포바다가 있어요"]);
  expect(marked()).toBe("서울");
  compose("석");
  expect(shown()).toEqual(["서귀포바다가 있어요"]);
  // This Enter only ends the syllable. It must neither choose nor send the form.
  fireEvent.keyDown(input(), { key: "Enter", keyCode: 229, which: 229, isComposing: true });
  expect(screen.getByRole("listbox")).toBeInTheDocument();
  fireEvent.compositionEnd(input(), { data: "석" });
  expect(asked.mock.calls).toEqual([["ㅅ"], ["서"], ["석"]]);
  fireEvent.keyDown(input(), { key: "Enter" });
  await closed();
  expect(input()).toHaveValue("서귀포");
  await waitFor(() => expect(asked).toHaveBeenLastCalledWith(""));
});

it("says that nothing was found, and goes back to what was chosen", async () => {
  render(<ComboboxField label="도시" options={cities} defaultValue="jeju" />);
  expect(input()).toHaveValue("제주");
  await userEvent.click(input());
  await screen.findByRole("listbox");
  // What is chosen is no search: all the others can be seen as well.
  expect(shown()).toHaveLength(5);
  expect(screen.getByRole("option", { name: "제주" })).toHaveAttribute("aria-selected", "true");
  await userEvent.keyboard("도");
  expect(shown()).toEqual([]);
  expect(screen.getAllByRole("status").map((each) => each.textContent).join("")).toBe("결과가 없어요");
  await expectAccessible();
  await userEvent.keyboard("{Escape}");
  await closed();
  await userEvent.tab();
  expect(input()).toHaveValue("제주");
});

it("passes over what is disabled, and can be emptied", async () => {
  const change = vi.fn();
  render(<ComboboxField label="도시" options={cities} defaultValue="busan" clearable onValueChange={change} />);
  await userEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(change).toHaveBeenLastCalledWith("", expect.anything());
  expect(input()).toHaveValue("");
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();
  await userEvent.type(input(), "울릉");
  await userEvent.click(await screen.findByRole("option", { name: "울릉도" }));
  expect(change).toHaveBeenCalledTimes(1);
});

it("keeps to its value when it is controlled", async () => {
  function Refuses() {
    const [value] = useState("seoul");
    return <ComboboxField label="도시" options={cities} value={value} />;
  }
  render(<Refuses />);
  await userEvent.click(input());
  await userEvent.click(await screen.findByRole("option", { name: "제주" }));
  await closed();
  await userEvent.tab();
  expect(input()).toHaveValue("서울");
});

it("takes several, each with a button to take it out again", async () => {
  const change = vi.fn();
  render(<ComboboxField label="도시" multiple options={cities} defaultValue={["jeju"]} placeholder="도시 검색" onValueChange={change} />);
  await expectAccessible();
  expect(input()).not.toHaveAttribute("placeholder");
  await userEvent.type(input(), "ㅂㅅ{Enter}");
  expect(change).toHaveBeenLastCalledWith(["jeju", "busan"], expect.anything());
  // Ready for the next search.
  expect(input()).toHaveValue("");
  await closed();
  await userEvent.click(input());
  await userEvent.click(await screen.findByRole("option", { name: "서울" }));
  await userEvent.click(screen.getByRole("option", { name: "서울" }));
  expect(change.mock.calls.slice(1).map(([values]) => values)).toEqual([["jeju", "busan", "seoul"], ["jeju", "busan"]]);
  // Who looks through the list may want more of it.
  expect(screen.getByRole("listbox")).toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await closed();
  await userEvent.click(screen.getByRole("button", { name: "제주 지우기" }));
  expect(change).toHaveBeenLastCalledWith(["busan"], expect.anything());
  await userEvent.type(input(), "{Backspace}");
  expect(change).toHaveBeenLastCalledWith([], expect.anything());
  expect(input()).toHaveAttribute("placeholder", "도시 검색");
});

it("is part of a form and goes back to its first value", async () => {
  render(
    <form data-testid="form">
      <ComboboxField label="도시" name="city" options={cities} defaultValue="jeju" />
      <ComboboxField label="여러 도시" name="cities" multiple options={cities} defaultValue={["seoul", "busan"]} />
    </form>,
  );
  const form = screen.getByTestId<HTMLFormElement>("form");
  const sent = () => [...new FormData(form)].map(([name, value]) => `${name}=${value}`);
  expect(sent()).toEqual(["city=jeju", "cities=seoul", "cities=busan"]);
  const [one, many] = screen.getAllByRole("combobox") as [HTMLInputElement, HTMLInputElement];
  await userEvent.clear(one);
  await userEvent.type(one, "부산{Enter}");
  await userEvent.type(many, "{Backspace}{Escape}");
  expect(sent()).toEqual(["city=busan", "cities=seoul"]);
  await closed();
  form.reset();
  await waitFor(() => expect(sent()).toEqual(["city=jeju", "cities=seoul", "cities=busan"]));
  expect(one).toHaveValue("제주");
});

it("can belong to a form somewhere else on the page", async () => {
  render(
    <>
      <form id="order" data-testid="form" />
      <ComboboxField label="도시" name="city" form="order" options={cities} defaultValue="jeju" />
    </>,
  );
  const form = screen.getByTestId<HTMLFormElement>("form");
  expect(new FormData(form).get("city")).toBe("jeju");
  await userEvent.clear(input());
  expect(new FormData(form).get("city")).toBe("");
  form.reset();
  await waitFor(() => expect(new FormData(form).get("city")).toBe("jeju"));
});

it("shows an error, and cannot be changed when it is read-only", async () => {
  render(<ComboboxField label="도시" options={cities} multiple defaultValue={["jeju"]} readOnly errorMessage="도시를 골라주세요" required />);
  expect(input()).toBeInvalid();
  expect(input()).toHaveAccessibleDescription("도시를 골라주세요");
  await userEvent.click(input());
  await userEvent.click(await screen.findByRole("option", { name: "서울" }));
  expect(screen.queryByRole("button", { name: "서울 지우기" })).not.toBeInTheDocument();
  await expectAccessible();
});

it("leaves the search to a server, and still knows what was chosen", async () => {
  const asked = vi.fn();
  const props = { label: "도시", filter: null, onQueryChange: asked, multiple: true, defaultValue: ["seoul"] } as const;
  const { rerender } = render(<ComboboxField {...props} options={cities.slice(0, 1)} />);
  await userEvent.type(input(), "바다");
  expect(asked.mock.calls).toEqual([["바"], ["바다"]]);
  rerender(<ComboboxField {...props} options={[]} loading />);
  expect(screen.getAllByRole("status").map((each) => each.textContent).join("")).toBe("불러오는 중");
  rerender(<ComboboxField {...props} options={cities.slice(1, 2)} />);
  // Its name has nothing of what was typed. The server will know why.
  expect(shown()).toEqual(["서귀포바다가 있어요"]);
  // While the list is open, only the list and the input are there for a screen reader.
  expect(screen.getByRole("button", { name: "서울 지우기", hidden: true })).toBeInTheDocument();
});

it("can be put together from its parts", async () => {
  interface Airport extends ComboboxOption {
    city: string;
  }
  const airports: Airport[] = [
    { value: "ICN", label: "인천국제공항", city: "서울" },
    { value: "PUS", label: "김해국제공항", city: "부산" },
  ];
  render(
    <Combobox.Root items={airports} filter={({ city }, query) => city.startsWith(query)}>
      <Combobox.Input aria-label="공항" className="mine" classNames={{ input: "inner" }} data-testid="input" />
      <Combobox.Content<Airport> empty="그런 공항은 없어요">
        {({ value, label, city }) => (
          <Combobox.Item key={value} value={value} description={city}>
            {label}
          </Combobox.Item>
        )}
      </Combobox.Content>
    </Combobox.Root>,
  );
  expect(input()).toBe(screen.getByTestId("input"));
  expect(input()).toHaveClass("inner");
  expect(input().closest(".mine")).toHaveClass("mulbit-combobox__root");
  await userEvent.click(screen.getByRole("button", { name: "목록 열기" }));
  const list = await screen.findByRole("listbox");
  expect(within(list).getAllByRole("option")).toHaveLength(2);
  await userEvent.type(input(), "부산");
  expect(shown()).toEqual(["김해국제공항부산"]);
  await userEvent.type(input(), "항");
  expect(screen.getByText("그런 공항은 없어요")).toBeInTheDocument();
});

it("is focused by its label, also with an id of its own", async () => {
  render(<ComboboxField id="city" label="도시" options={cities} />);
  expect(input()).toHaveAttribute("id", "city");
  await userEvent.click(screen.getByText("도시"));
  expect(input()).toHaveFocus();
});

it("tells a server when what was typed is cleared away", async () => {
  const asked = vi.fn();
  render(<ComboboxField label="도시" options={cities} filter={null} clearable defaultValue="busan" onQueryChange={asked} />);
  await userEvent.clear(input());
  await userEvent.type(input(), "서");
  await userEvent.click(document.querySelector<HTMLElement>("[aria-label=지우기]")!);
  expect(asked.mock.calls.at(-1)).toEqual([""]);
});

it("opens for a click that comes without a press, as from a sheet that keeps the tap to itself", async () => {
  render(<ComboboxField label="도시" options={cities} />);
  fireEvent.click(input());
  expect(await screen.findByRole("listbox")).toBeInTheDocument();
  // One that is open stays so.
  fireEvent.click(input());
  expect(screen.getByRole("listbox")).toBeInTheDocument();
});

it("knows the options in groups by their own type", () => {
  interface Person extends ComboboxOption {
    team: string;
  }
  const groups = [{ label: "서울", items: [{ value: "u1", label: "고은별", team: "디자인" }] satisfies Person[] }];
  render(
    <Combobox.Root items={groups} filter={({ team }, query) => team.includes(query)} defaultOpen>
      <Combobox.Input aria-label="맡을 사람" />
      <Combobox.Content<(typeof groups)[number]>>
        {(group) => (
          <Combobox.Group key={group.label} label={group.label} items={group.items}>
            {({ value, label, team }) => (
              <Combobox.Item key={value} value={value} description={team}>
                {label}
              </Combobox.Item>
            )}
          </Combobox.Group>
        )}
      </Combobox.Content>
    </Combobox.Root>,
  );
  expect(shown()).toEqual(["고은별디자인"]);
});

it("follows what is typed in Safari, where a syllable takes the place of the one before", async () => {
  render(<ComboboxField label="도시" options={cities} />);
  const type = (text: string, inputType: string) => fireEvent.input(input(), { target: { value: text }, inputType });
  await userEvent.tab();
  // Filled in by the browser, it is nothing to choose from.
  type("서울", "insertReplacementText");
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  type("", "deleteContentBackward");
  type("ㅈ", "insertText");
  await screen.findByRole("listbox");
  expect(marked()).toBe("제주");
  type("제", "insertReplacementText");
  type("젝", "insertReplacementText");
  expect(shown()).toEqual([]);
  type("제", "insertReplacementText");
  expect(marked()).toBe("제주");
  // Typing goes back to the first one from wherever the arrow keys were.
  type("ㅅ", "insertText");
  await userEvent.keyboard("{ArrowDown}");
  expect(marked()).toMatch(/^서귀포/);
  type("서", "insertReplacementText");
  expect(marked()).toBe("서울");
  await userEvent.keyboard("{Escape}");
  await closed();
  type("석", "insertReplacementText");
  expect(await screen.findByRole("option", { name: /서귀포/ })).toHaveAttribute("data-highlighted");
});

it("keeps what is typed when Enter comes before the answer, and neither chooses nor sends the form", async () => {
  const change = vi.fn();
  const send = vi.fn((event: React.FormEvent) => event.preventDefault());
  const down = vi.fn();
  const field = (options: ComboboxOption[], loading: boolean) => (
    <form onSubmit={send}>
      <ComboboxField label="도시" name="city" filter={null} options={options} loading={loading} onValueChange={change} onKeyDown={down} />
      <button type="submit">보내기</button>
    </form>
  );
  const { rerender } = render(field(cities.slice(0, 2), false));
  await userEvent.type(input(), "서");
  // The answer to the letters before is still there, and its first row is marked.
  rerender(field(cities.slice(0, 2), true));
  expect(marked()).toBe("서울");
  await userEvent.type(input(), "귀{Enter}");
  expect(down).toHaveBeenLastCalledWith(expect.objectContaining({ key: "Enter" }));
  expect(input()).toHaveValue("서귀");
  expect(screen.getByRole("listbox", { hidden: true })).toBeInTheDocument();
  expect(change).not.toHaveBeenCalled();
  expect(send).not.toHaveBeenCalled();
  rerender(field(cities.slice(1, 2), false));
  expect(marked()).toMatch(/^서귀포/);
  await userEvent.keyboard("{Enter}");
  expect(change).toHaveBeenCalledExactlyOnceWith("seogwipo", expect.anything());
  expect(input()).toHaveValue("서귀포");
  await closed();
  // With the list closed Enter is for the form, whatever is on its way.
  rerender(field(cities.slice(1, 2), true));
  await userEvent.keyboard("{Enter}");
  expect(send).toHaveBeenCalledOnce();
});

it("waits with nothing listed as well", async () => {
  const send = vi.fn((event: React.FormEvent) => event.preventDefault());
  render(
    <form onSubmit={send}>
      <ComboboxField label="도시" name="city" filter={null} options={[]} loading />
      <button type="submit">보내기</button>
    </form>,
  );
  await userEvent.type(input(), "sea{Enter}");
  expect(input()).toHaveValue("sea");
  expect(input()).toHaveAttribute("aria-expanded", "true");
  expect(send).not.toHaveBeenCalled();
  // Who does not want to wait closes the list first.
  await userEvent.keyboard("{Escape}{Enter}");
  expect(send).toHaveBeenCalledOnce();
});

it("also waits when it is put together from its parts, on whatever row the arrow keys are", async () => {
  const change = vi.fn();
  render(
    <Combobox.Root items={cities} onValueChange={change}>
      <Combobox.Input aria-label="도시" />
      <Combobox.Content loading>{({ value, label }) => <Combobox.Item key={value} value={value}>{label}</Combobox.Item>}</Combobox.Content>
    </Combobox.Root>,
  );
  await userEvent.type(input(), "부{Enter}{ArrowDown}{Enter}");
  expect(input()).toHaveValue("부");
  expect(change).not.toHaveBeenCalled();
});

it("says when the arrow keys have marked a row, and not a pointer or what is typed", async () => {
  const heard = vi.fn();
  render(
    <Combobox.Root items={cities} defaultValue="busan" onItemHighlighted={heard}>
      <Combobox.Input aria-label="도시" />
      <Combobox.Content>{({ value, label }) => <Combobox.Item key={value} value={value}>{label}</Combobox.Item>}</Combobox.Content>
    </Combobox.Root>,
  );
  const byKeys = () => screen.getByRole("listbox").closest("[data-by-keys]") !== null;
  await userEvent.click(input());
  await screen.findByRole("listbox");
  expect(byKeys()).toBe(false);
  await userEvent.keyboard("{ArrowDown}");
  expect(byKeys()).toBe(true);
  expect(heard).toHaveBeenCalled();
  await userEvent.hover(screen.getByRole("option", { name: "서울" }));
  expect(marked()).toBe("서울");
  expect(byKeys()).toBe(false);
  await userEvent.keyboard("{ArrowDown}");
  expect(byKeys()).toBe(true);
  await userEvent.clear(input());
  await userEvent.type(input(), "ㅅ");
  expect(marked()).toBe("서울");
  expect(byKeys()).toBe(false);
  await userEvent.keyboard("{Escape}");
  await closed();
  // It opens on what is chosen.
  await userEvent.keyboard("{ArrowDown}");
  await screen.findByRole("listbox");
  expect(byKeys()).toBe(true);
});
