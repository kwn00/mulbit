import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Chip, ToggleChip } from "../../src/components/chip/index.ts";
import { Menu } from "../../src/components/menu/index.ts";
import { conditions } from "../../src/recipe/conditions.ts";

const ON = conditions._pressed[0]!.replace("&", "");

it("does not take a chip whose menu is open for one that is on", async () => {
  render(
    <>
      <Menu.Root>
        <Menu.Trigger render={<Chip>가까운 순</Chip>} />
        <Menu.Content>
          <Menu.Item>이름 순</Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <ToggleChip defaultPressed>지금 열린 곳</ToggleChip>
    </>,
  );
  const on = screen.getByRole("button", { name: "지금 열린 곳" });
  const trigger = screen.getByRole("button", { name: "가까운 순" });
  await userEvent.click(trigger);
  await screen.findByRole("menu");
  expect(trigger).toHaveAttribute("data-popup-open");
  expect(trigger.matches(ON)).toBe(false);
  expect(on.matches(ON)).toBe(true);
});

it("lets a server component work out the pages", () => {
  const file = path.join(import.meta.dirname, "../../src/components/pagination/pagination-items.ts");
  expect(readFileSync(file, "utf8")).not.toContain("use client");
});
