import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Switch } from "../../src/components/switch/index.ts";
import { attachLens } from "../../src/glass/attach.ts";

const asked = vi.hoisted(() => vi.fn());
vi.mock("../../src/glass/own.ts", () => {
  asked();
  const own = Object.assign(() => {}, { end() {} });
  return { createOwnLens: () => own, attachCopy: () => () => {} };
});

const SAFARI = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15";
const others = {
  Chrome: ["Google Inc.", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Safari/537.36"],
  "Chrome that passes for an iPhone": ["Google Inc.", SAFARI],
  Firefox: ["", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:150.0) Gecko/20100101 Firefox/150.0"],
};

/** Holds a switch, and gives a pane something to bend. */
async function use([vendor, userAgent]: string[]) {
  vi.spyOn(navigator, "vendor", "get").mockReturnValue(vendor!);
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent!);
  render(<Switch aria-label="알림" />);
  fireEvent.pointerDown(screen.getByRole("switch"), { button: 0, buttons: 1, isPrimary: true, pointerId: 1, clientX: 10 });
  const pane = document.body.appendChild(document.createElement("div"));
  const copy = pane.appendChild(document.createElement("span"));
  copy.hidden = true;
  const off = attachLens(pane, { copy });
  await new Promise((done) => setTimeout(done, 100));
  off();
  fireEvent.pointerUp(document, { pointerId: 1 });
}

afterEach(() => vi.restoreAllMocks());

// In this order, as a script is only ever asked for once.
it.each(Object.entries(others))("%s never asks for the script of WebKit", async (_, who) => {
  await use(who);
  expect(asked).not.toHaveBeenCalled();
});
it("Safari does", async () => {
  await use(["Apple Computer, Inc.", SAFARI]);
  await waitFor(() => expect(asked).toHaveBeenCalled());
});
