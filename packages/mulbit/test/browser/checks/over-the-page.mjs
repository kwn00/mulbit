/** What lies over the page: dialogs, sheets, popovers and snackbars. */

const middle = async (locator) => {
  const { x, y, width, height } = await locator.boundingBox();
  return [x + width / 2, y + height / 2];
};
/** A press takes its time. */
const press = async (page, locator, held = 80) => {
  await page.mouse.move(...(await middle(locator)));
  await page.mouse.down();
  await page.waitForTimeout(held);
  await page.mouse.up();
};

/** That the second half of a double click is no answer, and that only the answer that was pressed says that it is busy. */
async function checkAnswers({ open, report }) {
  for (const hasTouch of [false, true]) {
    const page = await open("alert-dialog", { open: "none" }, { width: 390, height: 700 }, { hasTouch });
    const opener = page.getByRole("button", { name: "삭제", exact: true });
    const answer = page.getByRole("alertdialog").getByRole("button", { name: "삭제" });
    await press(page, opener);
    await page.waitForTimeout(900);
    const { x, y } = await answer.boundingBox();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
    // What opens it lies where the answer comes, and has no glass, so that nothing grows out of it.
    await opener.evaluate((node, [x, y]) => {
      node.className = "";
      node.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:100px;height:44px`;
    }, [x, y]);
    const input = hasTouch && (await page.context().newCDPSession(page));
    /** Two presses in the page itself, by its own clock, as a busy machine takes longer than is said here. */
    const twice = async (gap) => {
      const at = await middle(opener);
      const once = async () => {
        if (!input) {
          await page.mouse.down();
          await page.mouse.up();
          return;
        }
        await input.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: at[0], y: at[1] }] });
        await input.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      };
      if (!input) await page.mouse.move(...at);
      await page.evaluate(() => {
        window.presses = [];
        addEventListener("pointerdown", ({ timeStamp }) => window.presses.push(timeStamp), true);
      });
      await once();
      await page.waitForTimeout(gap);
      await once();
      await page.waitForTimeout(500);
      return page.evaluate(() => ({ after: window.presses[1] - window.presses[0], said: document.querySelector("output").textContent, focus: document.activeElement.textContent }));
    };
    const soon = await twice(120);
    if (soon.after < 450 && (soon.said || !(await answer.count()))) report(`alert-dialog: a second press after ${Math.round(soon.after)}ms (touch: ${hasTouch}) answers`);
    if (soon.after < 450 && soon.focus !== "취소") report(`alert-dialog: a second press (touch: ${hasTouch}) takes the focus to ${soon.focus}`);
    // Keys need not wait.
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
    await opener.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => document.activeElement.textContent === "취소");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(500);
    if (await answer.count()) report("alert-dialog: the keyboard has to wait for an answer");
    // And later it does answer.
    await twice(900);
    if ((await page.locator("output").textContent()) !== "삭제함") report("alert-dialog: a press a second later does not answer");
    await page.close();
  }
  const page = await open("alert-dialog", { open: "none" }, { width: 390, height: 700 });
  await press(page, page.getByRole("button", { name: "닫기" }));
  await page.waitForTimeout(900);
  await press(page, page.getByRole("button", { name: "임시 저장" }));
  await page.waitForTimeout(300);
  const answers = await page.evaluate(() => [...document.querySelectorAll("[role=alertdialog] button")].map((node) => [node.textContent, node.ariaBusy === "true" ? "busy" : node.disabled ? "off" : "on"].join(" ")).join());
  if (answers !== "계속 쓰기 off,임시 저장 busy,저장하지 않고 닫기 off") report(`alert-dialog: while one answer is under way they are ${answers}`);
  await page.close();
}

/** That an answer longer than the dialog ends in dots with large letters, and has one line however large they are. */
async function checkLongAnswers({ open, report }) {
  for (const [scene, name] of [["alert-dialog", "labels"], ["dialog", "labels"]]) {
    for (const [letters, width, high, long] of [["100%", 390, 44, false], ["200%", 320, 72, true], ["200%", 390, 72, true]]) {
      const page = await open(scene, { open: name }, { width, height: 760 });
      await page.evaluate((letters) => (document.documentElement.style.fontSize = letters), letters);
      await page.waitForTimeout(500);
      const { out, height, cut, lines } = await page.evaluate(() => {
        const pane = document.querySelector("[data-open]:is([role=dialog],[role=alertdialog])").getBoundingClientRect();
        const last = [...document.querySelectorAll("[class*=__footer] > button")].at(-1);
        const { left, right, height } = last.getBoundingClientRect();
        const text = last.querySelector("[class*=__text]");
        const { lineHeight } = getComputedStyle(text);
        return { out: Math.max(pane.left - left, right - pane.right), height, cut: text.scrollHeight > text.clientHeight + 1, lines: text.clientHeight / parseFloat(lineHeight) };
      });
      if (out > 0) report(`${scene}: with letters of ${letters} on ${width}px an answer goes ${out}px too far`);
      if (Math.abs(height - high) > 1 || Math.abs(lines - 1) > 0.1) report(`${scene}: with letters of ${letters} on ${width}px an answer is ${height}px high with ${lines} lines, and not ${high}px with one`);
      if (cut !== long) report(`${scene}: with letters of ${letters} on ${width}px an answer ${cut ? "ends" : "does not end"} in dots`);
      await page.close();
    }
  }
}

/** That a footer which the page lays out in its own way does as the page says. */
async function checkOwnFooters({ open, report }) {
  for (const [name, letters, across, high] of [["stacked", "100%", 1, 44], ["stacked", "200%", 1, 72], ["centred", "100%", 0, 44]]) {
    const page = await open("dialog", { open: name }, { width: 390, height: 760 });
    await page.evaluate((letters) => (document.documentElement.style.fontSize = letters), letters);
    await page.waitForTimeout(500);
    const found = await page.evaluate(() => {
      const box = (node) => node.getBoundingClientRect();
      const footer = document.querySelector("[data-open] [class*=__footer]");
      const { paddingLeft, paddingRight } = getComputedStyle(footer);
      const room = box(footer).width - parseFloat(paddingLeft) - parseFloat(paddingRight);
      return [...footer.querySelectorAll("button")].map((button) => ({ height: box(button).height, short: room - box(button).width, off: (box(button).top + box(button).bottom - box(footer).top - box(footer).bottom) / 2 }));
    });
    for (const { height, short, off } of found) if (Math.abs(height - high) > 1 || (across ? short > 1 : Math.abs(off) > 1)) report(`dialog: with letters of ${letters} a button (${name}) is ${height}px high, ${short}px less wide than its footer and ${off}px off its middle`);
    await page.close();
  }
}

/** That a button is as high as its label needs, whatever stands beside it, and that a label has one line where its button cannot grow. */
async function checkButtonHeights({ open, report }) {
  for (const [name, letters, high] of [["beside", "100%", 44], ["boxed", "100%", 44], ["boxed", "200%", 72]]) {
    const page = await open("dialog", { open: name }, { width: 390, height: 760 });
    await page.evaluate((letters) => (document.documentElement.style.fontSize = letters), letters);
    await page.waitForTimeout(500);
    const found = await page.evaluate(() => {
      const footer = document.querySelector("[data-open] [class*=__footer]");
      return [...footer.querySelectorAll("button")].map((button) => {
        const { bottom, height } = button.getBoundingClientRect();
        return { height, lines: Math.round(button.querySelector("[class*=__text]").clientHeight / (height > 60 ? 48 : 24)), up: Math.round(footer.getBoundingClientRect().bottom - bottom) };
      });
    });
    for (const { height, lines, up } of found) if (Math.abs(height - high) > 1 || lines !== 1 || up) report(`dialog: with letters of ${letters} a button (${name}) is ${height}px high, ${up}px above the edge, with ${lines} lines`);
    await page.close();
  }
}

/** A page that lets through what is under it, with a picture that would mix with the shade. White changes nothing there. */
const THIN = { background: "linear-gradient(#fff, #fff) rgb(255 0 0 / .5)", backgroundBlendMode: "multiply" };
/** Where scroll bars take room, the strip that is kept for the one of the page is as dark as the page. */
async function checkStrip({ browser, report }, scene, name, options = {}, ground = {}) {
  const own = await browser.browserType().launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  try {
    const size = { width: scene === "sidebar" ? 480 : 1000, height: 700 };
    const page = await own.newPage({ viewport: size });
    await page.goto(`http://127.0.0.1:${process.env.SCENE_PORT}/?${new URLSearchParams({ scene, open: "none", bg: "plain", ...options })}`);
    await page.waitForSelector("html[data-ready]");
    // The page has come in with an animation that holds its end.
    await page.addStyleTag({ content: "#root{min-height:200vh}main{background:none!important}body{animation:in .1s both}@keyframes in{from{opacity:.9}}" });
    await page.evaluate((ground) => Object.assign(document.body.style, ground), ground);
    await page.waitForTimeout(400);
    /** The colour of the page beside the strip, and that of the strip. */
    const look = async () => {
      const shot = (await page.screenshot({ clip: { x: size.width - 30, y: 0, width: 30, height: 4 } })).toString("base64");
      return page.evaluate(async (shot) => {
        const image = new Image();
        image.src = `data:image/png;base64,${shot}`;
        await image.decode();
        const pen = new OffscreenCanvas(30, 4).getContext("2d");
        pen.drawImage(image, 0, 0);
        return [4, 25].map((x) => [...pen.getImageData(x, 1, 1, 1).data].slice(0, 3));
      }, shot);
    };
    const apart = ([page, strip]) => Math.max(...page.map((value, i) => Math.abs(value - strip[i])));
    const [before] = await look();
    const what = `${scene}: beside the veil of ${name}${options.theme ? " in the dark" : ""}${ground.background ? " on a page one can see through" : ""}`;
    const opener = page.getByRole("button", { name, exact: true }).first();
    await press(page, opener);
    await page.waitForTimeout(1000);
    const opened = await look();
    // On black nobody sees a veil.
    if (Math.max(...before) > 60 && Math.max(...opened[0]) > Math.max(...before) - 20) report(`${what} there is no veil`);
    // In the scene of the sidebar the page is a little lighter than what is around it.
    if (apart(opened) > (scene === "sidebar" ? 12 : 3)) report(`${what} there is a strip in ${opened[1]} and not in ${opened[0]}`);
    if (scene === "dialog") {
      // The page turns dark behind it, slowly.
      await page.evaluate(() => {
        document.body.style.transition = "background-color .3s";
        document.documentElement.setAttribute("data-mulbit-theme", "dark");
      });
      await page.waitForTimeout(900);
      const turned = await look();
      if (apart(turned) > 3 || Math.max(...turned[0]) > 60) report(`${what} the page stays as it was when it turns dark: ${turned.join(" and ")}`);
      await page.evaluate(() => document.documentElement.setAttribute("data-mulbit-theme", "light"));
    }
    await page.keyboard.press("Escape");
    await page.waitForTimeout(900);
    const [after] = await look();
    if (after.join() !== before.join()) report(`${what} the page is ${after} once it is closed, and was ${before}`);
    const left = await page.evaluate(() => [document.documentElement, document.body].flatMap((node) => node.getAnimations()).filter(({ animationName }) => !animationName).length);
    if (left) report(`${what} something is left at the page`);
  } finally {
    await own.close();
  }
}

/** A body in another colour scheme than the root cannot name the ground of the page: the page is only as dark as under one veil. */
async function checkOtherScheme({ browser, report }) {
  const own = await browser.browserType().launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
  try {
    const page = await own.newPage({ viewport: { width: 1000, height: 700 } });
    await page.goto(`http://127.0.0.1:${process.env.SCENE_PORT}/?${new URLSearchParams({ scene: "dialog", open: "none", bg: "plain" })}`);
    await page.waitForSelector("html[data-ready]");
    await page.addStyleTag({ content: "#root{min-height:200vh}main{background:none!important}html{background:none!important}body{background:none!important;color-scheme:dark}" });
    await page.getByRole("button", { name: "큰 창", exact: true }).click();
    await page.waitForTimeout(1000);
    const turned = await page.evaluate(() => [document.documentElement, document.body].flatMap((node) => node.getAnimations()).length);
    if (turned) report("dialog: a page that shows the ground under a body in another colour scheme changes its colour");
  } finally {
    await own.close();
  }
}

/** That nothing scrolls where all of it fits, and that it opens at its beginning where it does not. */
async function checkBodies({ open, report }, scene, tall, low) {
  const bodyOf = (page) =>
    page.evaluate(() => {
      const body = document.querySelector("[data-open] [class*=__body]");
      const node = document.activeElement;
      return { over: body.scrollHeight - body.clientHeight, top: body.scrollTop, soft: body.hasAttribute("data-overflow"), focus: node.matches("[role=dialog]") ? "itself" : (node.getAttribute("aria-label") ?? node.textContent) };
    });
  const [name, { focus }] = tall;
  let page = await open(scene, { open: "none" }, { width: 800, height: 1100 });
  await press(page, page.getByRole("button", { name, exact: true }));
  await page.waitForTimeout(900);
  const fits = await bodyOf(page);
  if (fits.over || fits.soft) report(`${scene}: "${name}" fits and scrolls by ${fits.over}px`);
  if (fits.focus !== focus) report(`${scene}: "${name}" opens with the focus on ${fits.focus}`);
  // Lower, and as high as before.
  const [height] = await page.evaluate(() => [document.querySelector("[data-open] [class*=__body]").clientHeight]);
  await page.setViewportSize({ width: 800, height: 260 });
  await page.waitForTimeout(400);
  await page.setViewportSize({ width: 800, height: 1100 });
  await page.waitForTimeout(400);
  const again = await bodyOf(page);
  if (again.over || again.soft) report(`${scene}: "${name}" fits again and scrolls by ${again.over}px, ${height}px high`);
  await page.close();
  for (const by of ["mouse", "keys"]) {
    page = await open(scene, { open: "none" }, { width: 800, height: 420 });
    const opener = page.getByRole("button", { name: low, exact: true });
    if (by === "keys") await opener.press("Enter");
    else await press(page, opener);
    await page.waitForTimeout(900);
    const long = await bodyOf(page);
    if (!long.soft || long.top > 0) report(`${scene}: "${low}" opened by ${by} begins ${long.top}px down`);
    if (long.focus !== "itself") report(`${scene}: "${low}" opened by ${by} has the focus on ${long.focus}`);
    await page.close();
  }
}

/** That a tap on the grabber goes from height to height, and from the highest to the first one. */
async function checkGrabber({ openOnPhone, middleOf, report }) {
  const { page } = await openOnPhone("bottom-sheet", { open: "snap" });
  const grabber = page.getByRole("slider");
  await page.waitForTimeout(600);
  const seen = [];
  for (let i = 0; i < 3; i++) {
    const { x, y } = await middleOf(grabber);
    await page.touchscreen.tap(x, y);
    await page.waitForTimeout(900);
    seen.push((await grabber.count()) ? await grabber.getAttribute("aria-valuetext") : "closed");
    if (seen.at(-1) === "closed") break;
  }
  if (seen.join() !== "2/2,1/2,2/2") report(`bottom-sheet: taps on the grabber take it to ${seen}`);
  await page.close();
}

/** That a sheet which is open from the start stands where it rests from its first frame, and on a low screen still has room for a list. */
async function checkRests({ open, report }) {
  for (const reducedMotion of ["no-preference", "reduce"]) {
    const page = await open("bottom-sheet", { open: "none" }, { width: 390, height: 844 }, { reducedMotion });
    await page.addInitScript(() => {
      window.tops = [];
      const look = () => {
        const pane = document.querySelector(".mulbit-bottom-sheet__pane");
        if (pane) window.tops.push(Math.round(pane.getBoundingClientRect().top));
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await page.goto(page.url().replace("open=none", "open=snap"));
    await page.waitForTimeout(1500);
    const tops = await page.evaluate(() => [...new Set(window.tops)]);
    if (tops.join() !== "422") report(`bottom-sheet: open from the start (${reducedMotion}) it goes over ${tops.slice(0, 8)}`);
    // From then on it moves.
    await page.evaluate(() => (window.tops = []));
    await page.getByRole("slider").press("ArrowUp");
    await page.waitForTimeout(900);
    const seen = await page.evaluate(() => new Set(window.tops).size);
    if (reducedMotion === "reduce" ? seen > 2 : seen < 4) report(`bottom-sheet: on its way up (${reducedMotion}) it is seen in ${seen} places`);
    await page.close();
  }
  for (const [width, height] of [[844, 390], [667, 375], [568, 320]]) {
    const page = await open("bottom-sheet", { open: "snap" }, { width, height });
    await page.waitForTimeout(400);
    const seen = await page.evaluate(() => {
      const box = (part) => document.querySelector(`.mulbit-bottom-sheet__${part}`).getBoundingClientRect();
      const { top, bottom } = box("body");
      const opaque = getComputedStyle(document.querySelector(".mulbit-bottom-sheet__pane"), "::after").opacity;
      return { opaque, rows: [...document.querySelectorAll(".mulbit-bottom-sheet__body li")].filter((row) => row.getBoundingClientRect().bottom <= bottom + 2 && row.getBoundingClientRect().top >= top).length, out: box("footer").bottom - box("pane").bottom, title: box("title").top };
    });
    if (seen.rows < (height < 350 ? 1 : 2) || seen.out > -8 || seen.title < 0 || seen.opaque > 0.01) report(`bottom-sheet: on a screen of ${width} × ${height} it shows ${JSON.stringify(seen)}`);
    // Turned upright it is half of the screen again.
    await page.setViewportSize({ width: height, height: 844 });
    await page.waitForTimeout(900);
    const top = await page.evaluate(() => Math.round(document.querySelector(".mulbit-bottom-sheet__pane").getBoundingClientRect().top));
    if (top !== 422) report(`bottom-sheet: turned upright it stands at ${top}px`);
    await page.close();
  }
  // As much of the page stays in sight as the highest height leaves of it, and it is glass there.
  for (const [width, height, letters] of [[844, 390, "100%"], [390, 844, "200%"]]) {
    const page = await open("bottom-sheet", { open: "snap", points: "0.5,0.9" }, { width, height });
    await page.evaluate((letters) => {
      document.documentElement.style.fontSize = letters;
      dispatchEvent(new Event("resize"));
    }, letters);
    await page.getByRole("slider").press("End");
    await page.waitForTimeout(900);
    const [top, opaque] = await page.evaluate(() => {
      const pane = document.querySelector(".mulbit-bottom-sheet__pane");
      return [pane.getBoundingClientRect().top, getComputedStyle(pane, "::after").opacity];
    });
    if (Math.abs(top - height / 10) > 1 || opaque > 0.01) report(`bottom-sheet: at 0.9 of ${width} × ${height} with letters of ${letters} it stands at ${top}px and is ${opaque} opaque`);
    await page.close();
  }
}

/** That a snackbar lies above the buttons of an open sheet, and comes down as the sheet goes. */
async function checkAboveSheet({ open, report }) {
  for (const [sheet, letters, width] of [["plain", "100%", 390], ["plain", "200%", 320], ["snap", "100%", 390], ["snap", "200%", 390]]) {
    const page = await open("snackbar", { sheet }, { width, height: 844 }, { hasTouch: true });
    await page.evaluate((letters) => (document.documentElement.style.fontSize = letters), letters);
    await page.waitForTimeout(900);
    const send = page.getByRole("button", { name: "후기 남기기" });
    await send.tap();
    await page.waitForTimeout(1200);
    const bottomOf = () => page.locator(".mulbit-snackbar__root").evaluateAll(([node]) => node?.getBoundingClientRect().bottom);
    const gap = (await page.evaluate(() => document.querySelector(".mulbit-bottom-sheet__footer").getBoundingClientRect().top)) - (await bottomOf());
    if (!(Math.abs(gap - 8) <= 1.5)) report(`snackbar: over a sheet (${sheet}, letters of ${letters}) it lies ${gap}px above the buttons`);
    await page.getByRole("button", { name: "나중에 남기기" }).tap();
    await page.waitForTimeout(1200);
    const low = 844 - (await bottomOf());
    if (!(Math.abs(low - 12) <= 1.5)) report(`snackbar: once the sheet is gone it lies ${low}px above the edge`);
    await page.close();
  }
}
/** The same over the software keyboard, which is there at once, while the sheet takes its time to go up. */
async function checkAboveKeyboard({ open, report }) {
  const page = await open("snackbar", { sheet: "write" }, { width: 390, height: 844 }, { hasTouch: true, isMobile: true });
  await page.waitForTimeout(600);
  await page.getByLabel("후기").tap();
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    Object.defineProperty(visualViewport, "height", { configurable: true, value: 506 });
    visualViewport.dispatchEvent(new Event("resize"));
  });
  await page.waitForTimeout(1200);
  // On an iPhone a tap on a button leaves the focus in the field, and the keyboard stays.
  const send = page.getByRole("button", { name: "후기 남기기" });
  await send.evaluate((node) => node.click());
  await page.waitForTimeout(1200);
  const button = await send.boundingBox();
  if (!(button.y + button.height < 506)) report(`snackbar: the button of a sheet ends at ${button.y + button.height}px and the keyboard begins at 506px`);
  const { y, height } = await page.locator(".mulbit-snackbar__root").boundingBox();
  if (!(Math.abs(button.y - y - height - 8) <= 1.5)) report(`snackbar: over a sheet and the keyboard it lies ${button.y - y - height}px above the buttons`);
  await page.close();
}

/** That the time of a snackbar goes on when a finger has been on it. */
async function checkFingers({ openOnPhone, middleOf, report }) {
  for (const [what, by, two] of [["a finger that rests", [0, 0]], ["a small swipe", [6, 0]], ["a swipe that throws one of two away", [160, 0], true]]) {
    const { page, drag } = await openOnPhone("snackbar", {});
    const show = page.getByRole("button", { name: "알리기" });
    await show.tap();
    if (two) await show.tap();
    await page.waitForTimeout(700);
    const at = await middleOf(page.locator(".mulbit-snackbar__root[data-front]"));
    await drag(at, by);
    await page.waitForTimeout(5200);
    const left = await page.locator(".mulbit-snackbar__root").count();
    if (left) report(`snackbar: ${left} stay after ${what}`);
    await page.close();
  }
}

const all = (...checks) => async (tools) => {
  for (const check of checks) await check(tools);
};
export const checks = {
  "alert-dialog": all(checkAnswers, checkLongAnswers, (tools) => checkStrip(tools, "alert-dialog", "삭제"), (tools) => checkStrip(tools, "alert-dialog", "삭제", {}, THIN)),
  dialog: all(
    checkButtonHeights,
    checkOwnFooters,
    checkOtherScheme,
    (tools) => checkStrip(tools, "dialog", "큰 창"),
    (tools) => checkBodies(tools, "dialog", ["약관", { focus: "" }], "약관"),
  ),
  "bottom-sheet": all((tools) => checkStrip(tools, "bottom-sheet", "목록"), (tools) => checkStrip(tools, "bottom-sheet", "목록", { theme: "dark" }), checkRests, checkGrabber),
  sidebar: (tools) => checkStrip(tools, "sidebar", "사이드바", { closed: 1, in: "page" }),
  popover: (tools) => checkBodies(tools, "popover", ["소리", { focus: "소리 크기" }], "끝에 버튼"),
  snackbar: all(checkAboveSheet, checkAboveKeyboard, checkFingers),
};
