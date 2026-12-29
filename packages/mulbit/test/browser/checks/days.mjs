/** What only a browser that lays it out can tell of `Calendar` and `DateField`. */
async function checkDays({ open, middleOf, report }) {
  const start = async (show, size, letters) => {
    const page = await open("calendar", { show }, size);
    if (letters) await page.addStyleTag({ content: `html{font-size:${letters}}` });
    await page.waitForTimeout(letters ? 300 : 0);
    return page;
  };
  /** As a person does it: a press takes its time. */
  const press = async (page, { x, y }) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(90);
    await page.mouse.up();
  };

  // A field shows all of its days. One line in it is as high as one of a `Select`.
  for (const [letters, large, medium] of [["16px", 52, 44], ["32px", 72, 72]]) {
    const page = await start("fields", { width: 320, height: 900 }, letters);
    const fields = await page.getByRole("combobox").evaluateAll((all) =>
      all.map((field) => {
        const [text, box] = [field.querySelector("[class*=__value]"), field.getBoundingClientRect()];
        const words = document.createRange();
        words.selectNodeContents(text);
        const { left, right, top, bottom } = words.getBoundingClientRect();
        return { is: text.textContent, whole: text.scrollWidth <= text.clientWidth && left >= box.left && right <= box.right && top >= box.top && bottom <= box.bottom, lines: Math.round((bottom - top) / parseFloat(getComputedStyle(text).lineHeight)), height: box.height };
      }),
    );
    for (const { is, whole } of fields) if (!whole) report(`calendar: a field of 320px cuts ${is} with letters of ${letters}`);
    fields.forEach(({ is, lines, height }, i) => {
      if (lines === 1 && height !== [large, medium][i % 2]) report(`calendar: one line in a field with letters of ${letters} makes it ${height}px high: ${is}`);
    });
    if (letters === "16px" && fields.map(({ lines }) => lines).join() !== "2,2,1,1") report(`calendar: the fields have ${fields.map(({ lines }) => lines)} lines`);
    await page.close();
  }

  // Names and arrows keep clear of each other, however large the letters are, and with letters as they are all is as it was.
  for (const letters of ["16px", "32px"]) {
    for (const width of [320, 390]) {
      const page = await start("english", { width, height: 900 }, letters);
      const read = () =>
        page.evaluate(() => {
          const boxOf = (node) => {
            const words = document.createRange();
            words.selectNodeContents(node);
            return words.getBoundingClientRect();
          };
          const sizes = ["[aria-expanded]", "[role=columnheader]"].map((each) => getComputedStyle(document.querySelector(each)).fontSize).join(" ");
          const heads = [...document.querySelectorAll("[role=columnheader]")].map(boxOf);
          const gaps = heads.slice(1).map((head, i) => head.left - heads[i].right);
          const beside = document.querySelector("[aria-label='Previous month']").getBoundingClientRect().left - document.querySelector("[aria-expanded] svg").getBoundingClientRect().right;
          return { sizes, gap: Math.min(...gaps), beside, top: document.querySelector("[role=grid]").getBoundingClientRect().top };
        });
      const september = await read();
      if (september.gap < 2) report(`calendar: at ${width}px with letters of ${letters} there are ${september.gap}px between two weekdays`);
      if (september.beside < 0) report(`calendar: at ${width}px with letters of ${letters} the title goes ${-september.beside}px into the arrow beside it`);
      if (letters === "16px" && september.sizes !== "16px 13px") report(`calendar: at ${width}px the letters are ${september.sizes}`);
      for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Previous month" }).click();
      const may = await read();
      if (may.top !== september.top || may.sizes !== september.sizes) report(`calendar: at ${width}px with letters of ${letters} May has another title than September: ${JSON.stringify([may, september])}`);
      await page.locator("[aria-expanded]").click();
      await page.waitForTimeout(500);
      const cut = await page.getByRole("option").evaluateAll((all) =>
        all.flatMap((option) => {
          const words = document.createRange();
          words.selectNodeContents(option);
          return words.getBoundingClientRect().width > option.parentElement.clientWidth ? option.textContent : [];
        }),
      );
      if (cut.length) report(`calendar: at ${width}px with letters of ${letters} the lists cut ${cut}`);
      await page.close();
    }
  }

  // What opens out of something wide has its focus where it will be, and the page stays where it is.
  for (const [role, focused] of [["combobox", "[data-day='2026-10-29']"], ["button", "input"]]) {
    const page = await start("wide", { width: 1280, height: 800 });
    await press(page, await middleOf(page.getByRole(role).first()));
    await page.waitForTimeout(1200);
    const { down, top, bottom, right } = await page.evaluate((focused) => {
      const pane = document.querySelector("[role=dialog]").getBoundingClientRect();
      return { down: scrollY, top: pane.top, bottom: pane.bottom, right: document.activeElement.matches(focused) };
    }, focused);
    if (down || top < 0 || bottom > 800 || !right) report(`calendar: a popup of a wide ${role} takes the page ${down}px down, lies from ${top} to ${bottom} and has the focus ${right ? "in" : "beside"} ${focused}`);
    await page.close();
  }

  // In a layer the arrow stays under the finger, in months of four weeks and of six. In the page the calendar is as high as its weeks.
  for (const name of ["시트", "창", "풍선"]) {
    const page = await start("layers", { width: 390, height: 900 });
    await press(page, await middleOf(page.getByRole("button", { name, exact: true })));
    await page.waitForTimeout(1000);
    const arrow = page.getByRole("dialog").getByRole("button", { name: "다음 달" });
    const at = await middleOf(arrow);
    for (let i = 0; i < 4; i++) {
      await press(page, at);
      await page.waitForTimeout(600);
    }
    const month = await page.getByRole("dialog").getByRole("grid").getAttribute("aria-labelledby").then((id) => page.evaluate((id) => document.getElementById(id).textContent, id));
    if (month !== "2027년 4월") report(`calendar: in ${name}, pressing the arrow four times goes from December to ${month}`);
    await page.close();
  }
  const page = await start("layers", { width: 390, height: 900 });
  const calendar = page.getByTestId("page");
  const heights = [];
  for (let i = 0; i < 2; i++) {
    heights.push((await calendar.boundingBox()).height);
    await calendar.getByRole("button", { name: "다음 달" }).click();
    await page.waitForTimeout(700);
  }
  if (!(heights[1] > heights[0] + 40)) report(`calendar: in the page December is ${heights[0]}px high and January ${heights[1]}px`);
  await page.close();

  // On a phone on its side all that says where one is stays in sight, and the day that is chosen.
  for (const [height, letters] of [[375], [331], [320], [375, "32px"]]) {
    const page = await start("low", { width: 667, height }, letters);
    await press(page, await middleOf(page.getByRole("combobox")));
    await page.waitForTimeout(1200);
    const hidden = await page.evaluate(() =>
      ["[aria-live]", "[aria-label='다음 달']", "[role=columnheader]", "[data-selected]:focus"].filter((each) => {
        const node = document.querySelector(`[role=dialog] ${each}`);
        if (!node) return true;
        const { left, top, width, height } = node.getBoundingClientRect();
        // Above and below its middle too: half a number is not to be read.
        return [-6, 6].some((aside) => !node.contains(document.elementFromPoint(left + width / 2, top + height / 2 + aside)));
      }),
    );
    if (hidden.length) report(`calendar: in a window of ${height}px${letters ? ` with letters of ${letters}` : ""} one does not see ${hidden}`);
    await page.close();
  }

  // The keyboard goes on where the pointer was, and only then is there a ring.
  const months = await open("calendar");
  const day = (date) => months.getByTestId("calendar").locator(`[data-day="${date}"]`);
  const ring = (date) => day(date).evaluate((node) => node.matches(":focus-visible"));
  await press(months, await middleOf(day("2026-03-18")));
  if (await ring("2026-03-18")) report("calendar: a press leaves a ring on the day");
  await months.keyboard.press("ArrowRight");
  if (!(await ring("2026-03-19"))) report("calendar: an arrow key after a press leaves no ring on the day");
  await months.close();
}

export const checks = { calendar: checkDays };
