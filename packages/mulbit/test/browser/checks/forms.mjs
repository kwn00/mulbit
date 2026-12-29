/** What one writes and chooses in a form: locked by a fieldset, with large letters, sent with Enter, in a box that scrolls, on paper, and with a mouse. */

const press = async (page, part, held = 90) => {
  const { x, y, width, height } = await part.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.waitForTimeout(held);
  await page.mouse.up();
  await page.waitForTimeout(60);
};
const values = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("[aria-checked],[aria-pressed]")].map((node) => node.getAttribute("aria-checked") ?? node.getAttribute("aria-pressed"))
      .concat([...document.querySelectorAll("input[aria-roledescription],input[type=range]")].map((node) => node.value)).join(" "),
  );
/** Whatever can be pressed, by what it is called here. */
const controls = (page) => [
  ["switch", page.getByRole("switch")],
  ["checkbox", page.getByRole("checkbox", { name: "유모차" })],
  ["checkbox in a group", page.getByRole("checkbox", { name: "선크림" })],
  ["radio", page.getByRole("radio", { name: "정원" })],
  ["segment", page.getByRole("radio", { name: "월간" })],
  ["chip", page.getByRole("radio", { name: "일요일" })],
  ["chip that stays on", page.getByRole("button", { name: "조용한 방" })],
  ["toggle", page.getByRole("button", { name: "알림" })],
  ["quantity", page.getByRole("button", { name: "늘리기" }), 700],
  ["slider", page.locator(".mulbit-slider__control")],
];

/** Nothing in a fieldset that is turned off can be changed by a mouse, a finger or the keyboard, and everything in it once it is on. */
async function checkFieldset({ open, openOnPhone, report }) {
  const page = await open("forms", {}, { width: 500, height: 1100 });
  for (const [name, part, held] of controls(page)) {
    const before = await values(page);
    await press(page, part, held);
    if ((await values(page)) !== before) report(`forms: a mouse changes the ${name} in a fieldset that is turned off`);
  }
  await page.mouse.click(2, 2);
  await page.keyboard.press("Tab");
  if ((await page.evaluate(() => document.activeElement.id)) !== "lock") report("forms: the keyboard comes to what is in a fieldset that is turned off");
  const sent = () => page.evaluate(() => [...new FormData(document.querySelector("#form")).keys()].length);
  if (await sent()) report("forms: what is in a fieldset that is turned off is sent");
  await press(page, page.locator("#lock"));
  await page.waitForTimeout(200);
  for (const [name, part, held] of controls(page)) {
    const before = await values(page);
    await press(page, part, held);
    if ((await values(page)) === before) report(`forms: the ${name} cannot be changed after its fieldset is on again`);
  }
  if ((await sent()) < 8) report("forms: what is in a fieldset that is on again is not sent");
  await page.close();

  const { page: phone, drag } = await openOnPhone("forms", {});
  for (const [name, part] of controls(phone)) {
    await part.scrollIntoViewIfNeeded();
    const before = await values(phone);
    const { x, y, width, height } = await part.boundingBox();
    const thumb = name === "slider" && (await phone.locator("[data-drop]").last().boundingBox());
    await drag(thumb ? { x: thumb.x + thumb.width / 2, y: thumb.y + thumb.height / 2 } : { x: x + width / 2, y: y + height / 2 }, [thumb ? 60 : 1, 0], undefined, 600);
    if ((await values(phone)) !== before) report(`forms: a finger changes the ${name} in a fieldset that is turned off`);
  }
  await phone.context().close();
}

/** What the browser turns off by itself takes no press meanwhile, and the focus in the moment the page has unlocked it. */
async function checkUnlock({ open, report }) {
  const page = await open("forms", { show: "unlock" }, { width: 500, height: 1100 });
  const names = await page.evaluate(() => Object.keys(window.page.nodes));
  for (const name of names) {
    const { x, y, width, height } = await (await page.evaluateHandle((name) => window.page.nodes[name], name)).boundingBox();
    await page.mouse.click(x + width / 2, y + height / 2);
    const [focus, open, presses] = await page.evaluate(() => [document.activeElement.tagName, document.querySelectorAll("[aria-expanded=true]").length, window.page.presses]);
    if (focus !== "BODY" || open || presses) report(`forms: the ${name} answers a press in a fieldset that is turned off`);
  }
  for (const how of ["effect", "flushSync", "timer"]) {
    const lost = await page.evaluate(async (how) => {
      const lost = [];
      const moment = () => new Promise((done) => setTimeout(done, 30));
      for (const [name, node] of Object.entries(window.page.nodes)) {
        window.page.unlock[how](name);
        await moment();
        if (document.activeElement !== node) lost.push(name);
        document.activeElement.blur();
        window.page.lock();
        await moment();
      }
      return lost;
    }, how);
    if (lost.length) report(`forms: no focus for ${lost.join(", ")} after unlocking (${how})`);
  }
  await page.close();
}

/** With letters twice as large what is written can be read between a long prefix and suffix, and all of it is in the box. */
async function checkAffixes({ open, report }) {
  const page = await open("forms", { show: "affixes" }, { width: 320, height: 800 });
  const measure = () =>
    page.evaluate(() => {
      const pen = document.createElement("canvas").getContext("2d");
      return [...document.querySelectorAll(".mulbit-text-field__root")].map((root) => {
        const box = root.getBoundingClientRect();
        const input = root.querySelector("input");
        const { font, paddingRight } = getComputedStyle(input);
        pen.font = font;
        const beyond = [...root.children].filter((node) => {
          const { left, right, top, bottom } = node.getBoundingClientRect();
          return right > box.right + 0.5 || left < box.left || bottom > box.bottom + 0.5 || top < box.top - 0.5;
        });
        const full = root.querySelector(".full");
        return { height: Math.round(box.height), full: full && Math.round(full.offsetHeight), room: input.getBoundingClientRect().width - parseFloat(paddingRight), needs: pen.measureText(input.value.slice(0, 4)).width, beyond: beyond.length };
      });
    });
  await page.addStyleTag({ content: ".full{height:100%;border-inline-start:1px solid}" });
  const fields = await measure();
  const small = fields.map(({ height }) => height).join();
  for (const { full } of fields) if (full && full !== 52) report(`forms: a suffix that is to be as high as its field is ${full}px high`);
  if (small !== "52,52,44,52,44,52,52,52") report(`forms: fields with a prefix or a suffix are ${small}px high with normal letters`);
  await page.evaluate(() => (document.documentElement.style.fontSize = "32px"));
  await page.waitForTimeout(400);
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 800 });
    for (const [i, { room, needs, beyond }] of (await measure()).entries()) {
      if (room < needs) report(`forms: with large letters field ${i} has ${Math.round(room)}px for what is written at ${width}px`);
      if (beyond) report(`forms: with large letters something leaves field ${i} at ${width}px`);
    }
    const wide = await page.evaluate(() => document.scrollingElement.scrollWidth);
    if (wide > width) report(`forms: with large letters a page of ${width}px is ${wide}px wide`);
  }
  await page.close();
}

/** In the middle of a box that the page makes lower, and in whole words where there is hardly any room. */
async function checkSqueezed({ open, report }) {
  const page = await open("forms", { show: "squeezed" }, { width: 390, height: 600 });
  const { away, lines } = await page.evaluate(() => {
    const middle = (node) => node.getBoundingClientRect().top + node.getBoundingClientRect().height / 2;
    const input = document.querySelector(".low input");
    const words = [...document.querySelectorAll(".mulbit-text-field__prefix,.mulbit-text-field__suffix")].map((node) => node.firstChild);
    const range = document.createRange();
    const linesOf = (node, from, to) => (range.setStart(node, from), range.setEnd(node, to), new Set([...range.getClientRects()].map(({ top }) => top)).size);
    return { away: middle(input) - middle(input.parentElement), lines: words.map((node) => linesOf(node, node.data.lastIndexOf(" ") + 1, node.data.length)) };
  });
  if (Math.abs(away) > 0.5) report(`forms: in a lower field with a suffix the text is ${away}px from the middle`);
  if (lines.some((count) => count !== 1)) report(`forms: words before and after the text in a narrow column take ${lines.join()} lines`);
  await page.close();
}

/** Names that have room are whole at every width, and with forced colours the one that is turned off looks it. */
async function checkNames({ open, report }) {
  const page = await open("forms", { show: "names" }, { width: 480, height: 600 });
  for (let width = 300; width <= 420; width += 3) {
    const cut = await page.evaluate((width) => {
      document.querySelector(".names").parentElement.style.width = `${width + 40}px`;
      return [...document.querySelectorAll(".names [role=radio]")].flatMap((item) => {
        const { paddingLeft, paddingRight } = getComputedStyle(item);
        const label = item.querySelector(".mulbit-segmented-control__label");
        const range = document.createRange();
        range.selectNodeContents(label);
        const needs = range.getBoundingClientRect().width;
        return needs <= item.getBoundingClientRect().width - parseFloat(paddingLeft) - parseFloat(paddingRight) && label.getBoundingClientRect().width < needs - 0.001 ? [label.textContent] : [];
      });
    }, width);
    if (cut.length) report(`forms: ${cut.join(", ")} cut off with room to spare`);
  }
  await page.close();
  const forced = await open("forms", { show: "names" }, { width: 480, height: 600 }, { forcedColors: "active" });
  const [, other, off] = await forced.evaluate(() => [...document.querySelectorAll("#glass [role=radio]")].map((node) => getComputedStyle(node).color));
  if (other === off) report("forms: with forced colours a segment on glass that is turned off looks like the others");
  await forced.close();
}

/** What is hidden in an input scrolls along with it. */
async function checkHidden({ open, report }) {
  for (const hold of ["select", "date", "calendar", "quantity", "chips", "label", "count", "slider", "checkbox", "switch"]) {
    const page = await open("forms", { show: "hold", hold }, { width: 390, height: 600 });
    const height = await page.evaluate(() => document.scrollingElement.scrollHeight);
    if (height > 600) report(`forms: ${hold} at the end of a box that scrolls makes the page ${height}px high`);
    await page.close();
  }
}

/** On paper without backgrounds what is chosen has its colour, and nothing else, as white letters would be left without a ground. */
async function checkPaper({ open, report }) {
  const page = await open("forms", { show: "chosen", theme: "dark" }, { width: 480, height: 1000 });
  await page.emulateMedia({ media: "print" });
  const { chosen, others } = await page.evaluate(() => {
    const print = (selector) => [...document.querySelectorAll(selector)].map((node) => [node.className.toString().match(/mulbit-[\w-]+__\w+/)?.[0], getComputedStyle(node).printColorAdjust]);
    const parts = [".mulbit-switch__control", ".mulbit-checkbox__control", ".mulbit-radio-group__control", ".mulbit-chip__root", ".mulbit-toggle-button__root"];
    const on = ":is([data-checked],[data-pressed])";
    return {
      chosen: print([...parts.map((part) => part + on), "[aria-current=page]", ".mulbit-slider__range", ".mulbit-progress-bar__indicator"].join()),
      others: print([...parts.map((part) => `${part}:not(${on})`), ".mulbit-segmented-control__item", "button:not([aria-current],[data-pressed])", "label"].join()),
    };
  });
  if (chosen.length < 10) report(`forms: only ${chosen.length} chosen things to print`);
  for (const [part, how] of chosen) if (how !== "exact") report(`forms: ${part} loses its colour on paper`);
  for (const [part, how] of others) if (how === "exact") report(`forms: ${part} is printed as on the screen, and is not chosen`);
  await page.close();
}

/** Enter sends the number that is in the field, and a mouse that slides marks no text. */
async function checkKeysAndMouse({ open, report }) {
  const page = await open("forms", { show: "chosen" }, { width: 480, height: 1000 });
  const input = page.getByRole("textbox", { name: "인원" });
  await input.click();
  await page.keyboard.press("Control+A");
  await page.keyboard.type("99");
  await page.keyboard.press("Enter");
  const now = await page.evaluate(() => [document.activeElement.value, document.querySelector("input[name=people]").value].join());
  if (now !== "20,20") report(`forms: after 99 and Enter the field has, and sends, ${now}`);
  await page.close();
  const slid = await open("forms", { show: "slid" }, { width: 480, height: 500 });
  const thumb = await slid.locator("[data-drop]").boundingBox();
  // Chromium marks nothing from there anyway. Safari does, unless it is told not to go on with the press.
  await slid.evaluate(() => addEventListener("mousedown", (event) => (window.goesOn = !event.defaultPrevented)));
  await slid.mouse.move(thumb.x + 10, thumb.y + 10);
  await slid.mouse.down();
  await slid.mouse.move(thumb.x + 60, thumb.y + 60, { steps: 6 });
  await slid.mouse.up();
  const [goesOn, marked, value, focus] = await slid.evaluate(() => [window.goesOn, `${getSelection()}`, document.querySelector("input[type=range]").value, document.activeElement.type]);
  if (goesOn || marked) report("forms: a mouse that slides marks text");
  if (value === "30" || focus !== "range") report(`forms: a mouse slides to ${value}, with the focus on ${focus}`);
  await slid.close();
}

export const checks = {
  async forms(tools) {
    for (const check of [checkFieldset, checkUnlock, checkAffixes, checkSqueezed, checkNames, checkHidden, checkPaper, checkKeysAndMouse]) await check(tools);
  },
};
