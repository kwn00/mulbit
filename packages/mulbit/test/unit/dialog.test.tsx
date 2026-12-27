import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { Dialog } from "../../src/components/dialog/index.ts";
import { expectAccessible } from "./a11y.ts";

function Example() {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<ActionButton>열기</ActionButton>} />
      <Dialog.Content title="이름 바꾸기" description="다른 사람에게도 보여요.">
        <Dialog.Body>본문</Dialog.Body>
        <Dialog.Footer>
          <Dialog.Close render={<ActionButton>저장</ActionButton>} />
        </Dialog.Footer>
      </Dialog.Content>
    </Dialog.Root>
  );
}

it("opens with its name and description, and gives the focus back when it closes", async () => {
  render(<Example />);
  const trigger = screen.getByRole("button", { name: "열기" });
  await userEvent.click(trigger);
  const dialog = await screen.findByRole("dialog", { name: "이름 바꾸기" });
  expect(dialog).toHaveAccessibleDescription("다른 사람에게도 보여요.");
  await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
  await expectAccessible(dialog);
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await waitFor(() => expect(trigger).toHaveFocus());
});

it("closes with the button in the corner and with the answers", async () => {
  render(<Example />);
  for (const name of ["닫기", "저장"]) {
    await userEvent.click(screen.getByRole("button", { name: "열기" }));
    await screen.findByRole("dialog");
    await userEvent.click(screen.getByRole("button", { name }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  }
});

it("opens one over another, and closes the upper one first", async () => {
  render(
    <Dialog.Root defaultOpen>
      <Dialog.Content title="아래">
        <Dialog.Root>
          <Dialog.Trigger render={<ActionButton>하나 더</ActionButton>} />
          <Dialog.Content title="위" size="small" />
        </Dialog.Root>
      </Dialog.Content>
    </Dialog.Root>,
  );
  const lower = await screen.findByRole("dialog", { name: "아래" });
  await userEvent.click(screen.getByRole("button", { name: "하나 더" }));
  await screen.findByRole("dialog", { name: "위" });
  expect(lower).toHaveAttribute("data-nested-dialog-open");
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog", { name: "위" })).not.toBeInTheDocument());
  expect(screen.getByRole("dialog", { name: "아래" })).not.toHaveAttribute("data-nested-dialog-open");
  await waitFor(() => expect(screen.getByRole("button", { name: "하나 더" })).toHaveFocus());
});

it("can leave out the close button, and passes on refs and class names", async () => {
  const content = { current: null as HTMLDivElement | null };
  const body = { current: null as HTMLDivElement | null };
  render(
    <Dialog.Root defaultOpen>
      <Dialog.Content ref={content} className="mine" aria-label="미리보기" showCloseButton={false}>
        <Dialog.Body ref={body} className="text">
          본문
        </Dialog.Body>
      </Dialog.Content>
    </Dialog.Root>,
  );
  expect(content.current).toBe(await screen.findByRole("dialog", { name: "미리보기" }));
  expect(content.current).toHaveClass("mine");
  expect(body.current).toHaveClass("text", "mulbit-dialog__body");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

it("leaves the page in use when it is not modal", async () => {
  const { rerender } = render(<Dialog.Root defaultOpen><Dialog.Content title="창" /></Dialog.Root>);
  await screen.findByRole("dialog");
  const veil = () => document.querySelector(".mulbit-dialog__backdrop");
  expect(veil()).toBeInTheDocument();
  for (const modal of [false, "trap-focus"] as const) {
    rerender(<Dialog.Root key={String(modal)} defaultOpen modal={modal}><Dialog.Content title="창" /></Dialog.Root>);
    await screen.findByRole("dialog");
    expect(veil()).not.toBeInTheDocument();
    expect(document.querySelector(".mulbit-dialog__viewport--modeless_true")).toBeInTheDocument();
  }
});

it("keeps what is in it clear of the close button when it has no words of its own", async () => {
  const { rerender } = render(<Dialog.Root defaultOpen><Dialog.Content aria-label="안내">본문</Dialog.Content></Dialog.Root>);
  const dialog = await screen.findByRole("dialog");
  expect(dialog.firstElementChild?.firstElementChild).toHaveClass("mulbit-dialog__header");
  rerender(<Dialog.Root defaultOpen><Dialog.Content aria-label="안내" showCloseButton={false}>본문</Dialog.Content></Dialog.Root>);
  expect(dialog.querySelector(".mulbit-dialog__header")).not.toBeInTheDocument();
});

it("is joined to triggers somewhere else by a handle", async () => {
  const handle = Dialog.createHandle<string>();
  render(
    <>
      <Dialog.Trigger handle={handle} payload="여름">여름 열기</Dialog.Trigger>
      <Dialog.Trigger handle={handle} payload="겨울">겨울 열기</Dialog.Trigger>
      <Dialog.Root handle={handle}>{({ payload }) => <Dialog.Content title={`${payload} 앨범`} />}</Dialog.Root>
    </>,
  );
  await userEvent.click(screen.getByRole("button", { name: "겨울 열기" }));
  expect(await screen.findByRole("dialog", { name: "겨울 앨범" })).toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.getByRole("button", { name: "겨울 열기" })).toHaveFocus());
});

it("puts the focus close to where it was when what opened it is gone", async () => {
  const focus = vi.fn(() => null);
  function Albums({ finalFocus, tabIndex }: { finalFocus?: () => null; tabIndex?: number }) {
    const [albums, setAlbums] = useState(["여름", "겨울"]);
    return (
      <main>
        <ul tabIndex={tabIndex}>
          {albums.map((album) => (
            <li key={album}>
              <Dialog.Root>
                <Dialog.Trigger>{album}</Dialog.Trigger>
                <Dialog.Content title={album} finalFocus={finalFocus}>
                  <Dialog.Close onClick={() => setAlbums(albums.filter((each) => each !== album))}>지우기</Dialog.Close>
                </Dialog.Content>
              </Dialog.Root>
            </li>
          ))}
        </ul>
      </main>
    );
  }
  const remove = async (album: string) => {
    await userEvent.click(screen.getByRole("button", { name: album }));
    await userEvent.click(await screen.findByRole("button", { name: "지우기" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  };
  const { unmount } = render(<Albums tabIndex={-1} />);
  await remove("여름");
  await waitFor(() => expect(screen.getByRole("list")).toHaveFocus());
  unmount();
  const again = render(<Albums />);
  await remove("겨울");
  const main = screen.getByRole("main");
  await waitFor(() => expect(main).toHaveFocus());
  // It is only lent to it.
  await userEvent.tab();
  expect(main).not.toHaveAttribute("tabindex");
  again.unmount();
  // Whoever says where it goes has the last word.
  render(<Albums tabIndex={-1} finalFocus={focus} />);
  await remove("여름");
  expect(focus).toHaveBeenCalled();
  expect(screen.getByRole("list")).not.toHaveFocus();
});
