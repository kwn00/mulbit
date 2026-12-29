import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterAll, beforeAll, expect, it } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { Card } from "../../src/components/card/index.ts";
import { Checkbox, CheckboxGroup } from "../../src/components/checkbox/index.ts";
import { ComboboxField } from "../../src/components/combobox/index.ts";
import { ListItem } from "../../src/components/list/index.ts";
import { QuantityPicker } from "../../src/components/quantity-picker/index.ts";
import { RadioGroup, RadioGroupItem } from "../../src/components/radio-group/index.ts";
import { SearchField } from "../../src/components/search-field/index.ts";
import { SelectField } from "../../src/components/select/index.ts";
import { Slider } from "../../src/components/slider/index.ts";
import { HStack } from "../../src/components/stack/index.ts";
import { Switch } from "../../src/components/switch/index.ts";
import { TextArea } from "../../src/components/text-area/index.ts";
import { TextField } from "../../src/components/text-field/index.ts";

/** The rule of ours, without the rest of the sheet, which jsdom cannot read. */
const sheet = document.createElement("style");
beforeAll(() => {
  sheet.textContent = /\[class\*="?mulbit-"?\]\[hidden\][^{]*\{[^}]*\}/.exec(readFileSync(path.join(import.meta.dirname, "../../css/styles.css"), "utf8"))![0];
  document.head.append(sheet);
});
afterAll(() => sheet.remove());

const options = [{ value: "a", label: "가" }];
it.each<[string, ReactElement]>([
  ["ActionButton", <ActionButton hidden style={{ display: "grid" }}>지우기</ActionButton>],
  ["Card", <Card hidden style={{ display: "grid" }}>카드</Card>],
  ["HStack", <HStack hidden style={{ display: "grid" }}>줄</HStack>],
  ["Checkbox", <Checkbox hidden aria-label="동의" />],
  ["Checkbox with its words", <Checkbox hidden label="동의" description="약관" />],
  ["Switch", <Switch hidden aria-label="알림" />],
  ["Switch with its words", <Switch hidden label="알림" />],
  // These give what else they are told to a part of theirs.
  ["ListItem", <ListItem hidden title="줄" onClick={() => {}} />],
  ["ListItem as a link", <ListItem hidden title="줄" href="#a" />],
  ["TextField", <TextField hidden label="이름" description="설명" />],
  ["TextArea", <TextArea hidden label="이름" />],
  ["SearchField", <SearchField hidden label="이름" />],
  ["SelectField", <SelectField hidden label="이름" options={options} />],
  ["ComboboxField", <ComboboxField hidden label="이름" options={options} />],
  ["Slider", <Slider hidden label="이름" />],
  ["QuantityPicker", <QuantityPicker hidden label="이름" />],
  ["RadioGroup", <RadioGroup hidden label="이름">{null}</RadioGroup>],
  ["CheckboxGroup", <CheckboxGroup hidden label="이름">{null}</CheckboxGroup>],
])("%s is gone, with all that belongs to it, when the page hides it", (_name, element) => {
  const { container, rerender } = render(element);
  expect(container.firstElementChild).not.toBeVisible();
  rerender(<element.type {...(element.props as object)} hidden={undefined} />);
  expect(container.firstElementChild).toBeVisible();
});

it("hides one of several to choose from with its words", () => {
  render(<RadioGroup label="방"><RadioGroupItem hidden value="a" label="바다" /><RadioGroupItem value="b" label="정원" /></RadioGroup>);
  expect(screen.getByText("바다")).not.toBeVisible();
  expect(screen.getByText("정원")).toBeVisible();
});

it("leaves what a search in the page may find to the browser", () => {
  render(<ActionButton>지우기</ActionButton>);
  const button = screen.getByRole("button");
  button.setAttribute("hidden", "until-found");
  button.style.display = "grid";
  expect(getComputedStyle(button).display).toBe("grid");
});
