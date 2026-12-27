import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { AlertDialog } from "../../src/components/alert-dialog/index.ts";
import { BottomSheet } from "../../src/components/bottom-sheet/index.ts";
import { Dialog } from "../../src/components/dialog/index.ts";
import { Menu } from "../../src/components/menu/index.ts";
import { Popover } from "../../src/components/popover/index.ts";
import { Select } from "../../src/components/select/index.ts";
import { snackbar, SnackbarRegion } from "../../src/components/snackbar/index.ts";
import { Tooltip } from "../../src/components/tooltip/index.ts";
import { ThemeScope } from "../../src/theme/index.ts";

const themeOf = (element: Element | null) => element?.closest("[data-base-ui-portal]")?.getAttribute("data-mulbit-theme");

it("sets the theme on an element of its own, or on the one it is given, and passes everything on", () => {
  const ref = { current: null as HTMLDivElement | null };
  const { rerender } = render(<ThemeScope ref={ref} theme="dark" className="mine" data-testid="scope" />);
  expect(ref.current).toBe(screen.getByTestId("scope"));
  expect(ref.current).toHaveAttribute("data-mulbit-theme", "dark");
  expect(ref.current).toHaveClass("mine");
  rerender(<ThemeScope theme="light" render={<section data-testid="scope" />} />);
  expect(screen.getByTestId("scope").tagName).toBe("SECTION");
  expect(screen.getByTestId("scope")).toHaveAttribute("data-mulbit-theme", "light");
  rerender(<ThemeScope data-testid="scope" />);
  expect(screen.getByTestId("scope")).not.toHaveAttribute("data-mulbit-theme");
  expect(renderToString(<ThemeScope theme="dark">글</ThemeScope>)).toBe('<div data-mulbit-theme="dark">글</div>');
});

const overlays = {
  dialog: <Dialog.Root defaultOpen><Dialog.Content title="이름" className="it" /></Dialog.Root>,
  "alert dialog": <AlertDialog.Root defaultOpen><AlertDialog.Content title="이름" className="it" /></AlertDialog.Root>,
  "bottom sheet": <BottomSheet.Root defaultOpen><BottomSheet.Content title="이름" className="it" /></BottomSheet.Root>,
  popover: <Popover.Root defaultOpen><Popover.Trigger>열기</Popover.Trigger><Popover.Content title="이름" className="it" /></Popover.Root>,
  tooltip: <Tooltip open content="설명" className="it"><button type="button">버튼</button></Tooltip>,
  select: <Select.Root defaultOpen><Select.Trigger aria-label="고르기" /><Select.Content className="it"><Select.Item value="a">하나</Select.Item></Select.Content></Select.Root>,
};

it.each(Object.entries(overlays))("reaches a %s, which is drawn at the end of the document", (_, overlay) => {
  const { rerender } = render(<ThemeScope theme="dark">{overlay}</ThemeScope>);
  expect(themeOf(document.querySelector(".it"))).toBe("dark");
  rerender(<ThemeScope theme="dark"><ThemeScope theme="light"><ThemeScope>{overlay}</ThemeScope></ThemeScope></ThemeScope>);
  expect(themeOf(document.querySelector(".it"))).toBe("light");
});

it("reaches a menu, the menu in it and the snackbars, and leaves everything else alone", async () => {
  const menu = (
    <Menu.Root defaultOpen>
      <Menu.Trigger>열기</Menu.Trigger>
      <Menu.Content>
        <Menu.Sub defaultOpen>
          <Menu.SubTrigger>옮기기</Menu.SubTrigger>
          <Menu.SubContent>
            <Menu.Item>여행</Menu.Item>
          </Menu.SubContent>
        </Menu.Sub>
      </Menu.Content>
    </Menu.Root>
  );
  const { unmount } = render(<ThemeScope theme="dark">{menu}<SnackbarRegion /></ThemeScope>);
  snackbar("저장했어요");
  expect(themeOf(await screen.findByRole("menuitem", { name: "여행" }))).toBe("dark");
  expect(themeOf(screen.getByRole("menuitem", { name: "옮기기", hidden: true }))).toBe("dark");
  expect(themeOf((await screen.findByText("저장했어요")).closest(".mulbit-snackbar__root"))).toBe("dark");
  unmount();
  render(menu);
  expect(themeOf(await screen.findByRole("menuitem", { name: "여행" }))).toBeNull();
});
