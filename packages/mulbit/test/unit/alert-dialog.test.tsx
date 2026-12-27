import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, useState } from "react";
import { expect, it, vi } from "vitest";
import { ActionButton } from "../../src/components/action-button/index.ts";
import { AlertDialog } from "../../src/components/alert-dialog/index.ts";
import { expectAccessible } from "./a11y.ts";

const Example = ({ children, ...props }: AlertDialog.RootProps & { children: ReactNode }) => (
  <AlertDialog.Root {...props}>
    <AlertDialog.Trigger render={<ActionButton>지우기</ActionButton>} />
    <AlertDialog.Content title="사진을 삭제할까요?" description="되돌릴 수 없어요.">
      {children}
    </AlertDialog.Content>
  </AlertDialog.Root>
);
const open = async () => {
  await userEvent.click(screen.getByRole("button", { name: "지우기" }));
  return screen.findByRole("alertdialog", { name: "사진을 삭제할까요?" });
};
const gone = () => waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
/** A promise that is settled from outside. */
function deferred<T = void>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

it("asks with its name and description, starts on the safe answer and has words of its own", async () => {
  render(
    <Example>
      <AlertDialog.Action tone="critical" />
      <AlertDialog.Cancel />
    </Example>,
  );
  const dialog = await open();
  expect(dialog).toHaveAccessibleDescription("되돌릴 수 없어요.");
  // Even when it is not the first one.
  await waitFor(() => expect(screen.getByRole("button", { name: "취소" })).toHaveFocus());
  expect(screen.getByRole("button", { name: "확인" })).toBeInTheDocument();
  await expectAccessible(dialog);
});

it("closes with either answer and with Escape, and gives the focus back", async () => {
  const act = vi.fn();
  const change = vi.fn();
  render(
    <Example onOpenChange={change}>
      <AlertDialog.Cancel>아니요</AlertDialog.Cancel>
      <AlertDialog.Action onClick={act}>삭제</AlertDialog.Action>
    </Example>,
  );
  await open();
  await userEvent.click(screen.getByRole("button", { name: "아니요" }));
  await gone();
  expect(act).not.toHaveBeenCalled();
  await open();
  await userEvent.click(screen.getByRole("button", { name: "삭제" }));
  await gone();
  expect(act).toHaveBeenCalledOnce();
  expect(change).toHaveBeenLastCalledWith(false, expect.objectContaining({ reason: "close-press" }));
  await open();
  await userEvent.keyboard("{Escape}");
  await gone();
  await waitFor(() => expect(screen.getByRole("button", { name: "지우기" })).toHaveFocus());
});

it("stays open while the action is under way, and closes when it is done", async () => {
  const work = deferred();
  render(
    <Example>
      <AlertDialog.Cancel />
      <AlertDialog.Action onClick={() => work.promise}>삭제</AlertDialog.Action>
    </Example>,
  );
  await open();
  await userEvent.click(screen.getByRole("button", { name: "삭제" }));
  expect(screen.getByRole("button", { name: /삭제/ })).toHaveAttribute("aria-busy", "true");
  expect(screen.getByRole("button", { name: "취소" })).toBeDisabled();
  await userEvent.keyboard("{Escape}");
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  await act(async () => work.resolve());
  await gone();
  // Nothing of it is left the next time.
  await open();
  expect(screen.getByRole("button", { name: "삭제" })).not.toHaveAttribute("aria-busy");
});

it("stays open when the action fails or says no, and can be tried again", async () => {
  const seen: unknown[] = [];
  const listen = (reason: unknown) => seen.push(reason);
  process.on("unhandledRejection", listen);
  const answers = [() => Promise.reject(new Error("offline")), async () => false, () => false, async () => {}];
  const ask = vi.fn(() => answers.shift()!());
  render(
    <Example>
      <AlertDialog.Cancel />
      <AlertDialog.Action onClick={ask}>삭제</AlertDialog.Action>
    </Example>,
  );
  await open();
  for (let time = 1; time <= 3; time++) {
    await userEvent.click(screen.getByRole("button", { name: "삭제" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "삭제" })).not.toHaveAttribute("aria-busy"));
    expect(ask).toHaveBeenCalledTimes(time);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  }
  await userEvent.click(screen.getByRole("button", { name: "삭제" }));
  await gone();
  // The failure was not swallowed.
  expect(seen).toEqual([new Error("offline")]);
  process.off("unhandledRejection", listen);
});

it("can be controlled, and closed through its actions", async () => {
  const actions: NonNullable<AlertDialog.RootProps["actionsRef"]> = { current: null };
  function Controlled() {
    const [asking, setAsking] = useState(true);
    return (
      <Example open={asking} onOpenChange={setAsking} actionsRef={actions}>
        <AlertDialog.Cancel />
      </Example>
    );
  }
  render(<Controlled />);
  expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
  act(() => actions.current!.close());
  await gone();
});

it("passes on refs, class names and the props of its buttons", async () => {
  const content = { current: null as HTMLDivElement | null };
  const cancel = { current: null as HTMLButtonElement | null };
  render(
    <AlertDialog.Root defaultOpen>
      <AlertDialog.Content ref={content} className="mine" title="끝났어요" size="medium">
        <AlertDialog.Cancel ref={cancel} className="back" data-testid="cancel" />
        <AlertDialog.Action disabled>확인</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>,
  );
  expect(content.current).toBe(await screen.findByRole("alertdialog"));
  expect(content.current).toHaveClass("mine", "mulbit-alert-dialog__popup--size_medium");
  expect(cancel.current).toBe(screen.getByTestId("cancel"));
  expect(cancel.current).toHaveClass("back");
  expect(screen.getByRole("button", { name: "확인" })).toBeDisabled();
});

it("puts the focus close to where it was when its action disables what opened it", async () => {
  function Once() {
    const [used, setUsed] = useState(false);
    return (
      <section tabIndex={-1} aria-label="쿠폰">
        <AlertDialog.Root>
          <AlertDialog.Trigger render={<ActionButton disabled={used}>쓰기</ActionButton>} />
          <AlertDialog.Content title="쿠폰을 쓸까요?">
            <AlertDialog.Cancel />
            <AlertDialog.Action onClick={() => setUsed(true)}>쿠폰 쓰기</AlertDialog.Action>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </section>
    );
  }
  render(<Once />);
  await userEvent.click(screen.getByRole("button", { name: "쓰기" }));
  await userEvent.click(await screen.findByRole("button", { name: "쿠폰 쓰기" }));
  await gone();
  await waitFor(() => expect(screen.getByRole("region", { name: "쿠폰" })).toHaveFocus());
});

it("forgets an action that it was closed over, and is usable when it is opened again", async () => {
  const work = deferred();
  function Hurried() {
    const [asking, setAsking] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setAsking(true)}>묻기</button>
        <AlertDialog.Root open={asking} onOpenChange={setAsking}>
          <AlertDialog.Content title="보낼까요?">
            <AlertDialog.Cancel />
            <AlertDialog.Action
              onClick={() => {
                setAsking(false);
                return work.promise;
              }}
            >
              보내기
            </AlertDialog.Action>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </>
    );
  }
  render(<Hurried />);
  const ask = async () => {
    await userEvent.click(screen.getByRole("button", { name: "묻기" }));
    await screen.findByRole("alertdialog");
  };
  await ask();
  await userEvent.click(screen.getByRole("button", { name: "보내기" }));
  await gone();
  await ask();
  await userEvent.keyboard("{Escape}");
  await gone();
  await ask();
  await act(async () => work.resolve());
  await new Promise((done) => setTimeout(done, 50));
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "보내기" })).not.toHaveAttribute("aria-busy");
});

it("asks for the action once, however often it is pressed, and can be opened by a handle", async () => {
  const handle = AlertDialog.createHandle();
  const work = deferred();
  const send = vi.fn(() => work.promise);
  render(
    <AlertDialog.Root handle={handle}>
      <AlertDialog.Content title="보낼까요?">
        <AlertDialog.Action onClick={send}>보내기</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>,
  );
  act(() => handle.open(null));
  await screen.findByRole("alertdialog");
  await userEvent.dblClick(screen.getByRole("button", { name: "보내기" }));
  expect(send).toHaveBeenCalledOnce();
  await act(async () => work.resolve());
  await gone();
});

it("lies over its button when it is anchored, and pressing beside it leaves everything as it was", async () => {
  const leave = vi.fn();
  render(
    <AlertDialog.Root onOpenChange={leave}>
      <AlertDialog.Trigger render={<ActionButton>닫기</ActionButton>} />
      <AlertDialog.Content anchored title="쓰던 글을 저장할까요?">
        <AlertDialog.Cancel>계속 쓰기</AlertDialog.Cancel>
        <AlertDialog.Action>임시 저장</AlertDialog.Action>
        <AlertDialog.Action tone="critical">버리기</AlertDialog.Action>
      </AlertDialog.Content>
    </AlertDialog.Root>,
  );
  await userEvent.click(screen.getByRole("button", { name: "닫기" }));
  const dialog = await screen.findByRole("alertdialog", { name: "쓰던 글을 저장할까요?" });
  await expectAccessible(dialog);
  expect(screen.getByRole("button", { name: "계속 쓰기" })).toHaveFocus();
  // One over the other they are all grey, and the letters of one of them say what it does.
  expect(screen.getByRole("button", { name: "버리기" })).toHaveClass("mulbit-action-button__root--variant_neutralWeak", "mulbit-alert-dialog__action--tone_critical");
  await userEvent.click(dialog);
  expect(dialog).toBeInTheDocument();
  await userEvent.click(document.querySelector(".mulbit-alert-dialog__viewport")!);
  await gone();
  expect(leave).toHaveBeenLastCalledWith(false, expect.anything());
});

it("can be answered again when whoever holds its state keeps it open after the action", async () => {
  const work = deferred();
  render(
    <Example open onOpenChange={() => {}}>
      <AlertDialog.Cancel />
      <AlertDialog.Action onClick={() => work.promise}>삭제</AlertDialog.Action>
    </Example>,
  );
  await screen.findByRole("alertdialog");
  const button = screen.getByRole("button", { name: "삭제" });
  await userEvent.click(button);
  expect(button).toHaveAttribute("aria-busy", "true");
  await act(async () => work.resolve());
  await waitFor(() => expect(button).not.toHaveAttribute("aria-busy"));
  expect(screen.getByRole("button", { name: "취소" })).toBeEnabled();
});

it("does not close when a press that began in it ends beside it, as when text is chosen", async () => {
  render(
    <AlertDialog.Root defaultOpen>
      <AlertDialog.Content anchored title="쓰던 글을 저장할까요?">
        <AlertDialog.Cancel>계속 쓰기</AlertDialog.Cancel>
      </AlertDialog.Content>
    </AlertDialog.Root>,
  );
  const dialog = await screen.findByRole("alertdialog");
  const beside = document.querySelector(".mulbit-alert-dialog__viewport")!;
  // The browser then sends the click to what is around both.
  await userEvent.pointer([{ keys: "[MouseLeft>]", target: dialog }, { target: beside }, { keys: "[/MouseLeft]", target: beside }]);
  await new Promise((done) => setTimeout(done, 50));
  expect(dialog).toBeInTheDocument();
  await userEvent.click(beside);
  await gone();
});
