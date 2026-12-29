/**
 * What stands in bars and rows, on a narrow phone, with letters twice as large, beside a notch and on pages that change:
 * nothing covers anything, nothing is cut off, a title can be read on what is right behind it, and a bar follows the
 * screen that scrolls. And a picture in a card is where the page has put it.
 */
const scene = "bars-and-rows";
/** Everything gets another size at once, which is more than the observers in a page can tell in one frame. */
const letters = async (page, size) => {
  await page.evaluate((size) => {
    window.__swapped = true;
    document.documentElement.style.fontSize = size;
  }, size);
  await page.waitForTimeout(200);
  await page.evaluate(() => void (window.__swapped = false));
};

async function checkRows({ open, report }) {
  for (const [width, size] of [[390, "16px"], [360, "16px"], [320, "16px"], [390, "32px"], [320, "32px"]]) {
    const page = await open(scene, { bg: "plain" }, { width, height: 900 });
    await letters(page, size);
    const at = `${width}px wide, letters of ${size}`;
    const found = await page.evaluate(() => {
      const found = [];
      const box = (node) => node.getBoundingClientRect();
      /** What is written, and not the box it has. */
      const words = (node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect();
      };
      const meet = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
      const badge = document.querySelector("[data-in-column]");
      const [button, count] = [box(badge.querySelector("button")), box(badge.querySelector("[class*=__badge]"))];
      if (count.left > button.right) found.push(`the badge of a button in a column is ${count.left - button.right}px beside it`);
      const beside = Object.fromEntries(["long", "switch", "more", "value", "text-button", "link", "select-button"].map((id) => {
        const row = document.getElementById(id);
        const [content, suffix] = [".mulbit-list__content", ".mulbit-list__suffix"].map((part) => row.querySelector(part));
        for (const text of content.children) {
          for (const each of suffix.children.length ? suffix.children : [suffix]) if (meet(words(text), box(each))) found.push(`"${each.textContent}" covers "${text.textContent}"`);
        }
        for (const each of suffix.children) if (box(each).right > box(row).right + 0.5) found.push(`"${each.textContent}" is out of its row`);
        // Where the buttons end, and how much of the row they take with what is beside them.
        const share = suffix.offsetWidth / (box(row).right - 16 - box(content).left);
        return [id, box(suffix).top < box(content).bottom - 1 ? { share, end: box(row).right - box(suffix.lastElementChild ?? suffix).right } : { below: true, share }];
      }));
      for (const id of ["switch", "more", "value"]) if (beside[id].below) found.push(`what stands at the end of "${id}" has gone below the text`);
      const [title, suffix] = [".mulbit-list__headerTitle", ".mulbit-list__headerSuffix"].map((part) => words(document.querySelector(part)));
      if (meet(title, suffix)) found.push("the title of a list lies over what is beside it");
      for (const node of document.querySelectorAll(".mulbit-avatar__fallback")) {
        const [text, circle] = [words(node), box(node.closest("[class*=__root]"))];
        // In a group the next one begins at three quarters. Nothing of the smallest is as it is with letters of 100 %.
        const covered = node.closest(".mulbit-avatar__group") && node.closest("[class*=__root]").nextElementSibling ? circle.width / 4 : 0;
        const slack = circle.width < 30 ? 3 : 0.5;
        if (text.left < circle.left - slack || text.right > circle.right - covered + slack || text.top < circle.top - 0.5 || text.bottom > circle.bottom + 0.5) found.push(`"${node.textContent}" is cut off in a circle of ${circle.width}px`);
      }
      for (const card of document.querySelectorAll(".mulbit-card__header")) {
        const [heading, ...trailing] = [card.querySelector(".mulbit-card__heading"), ...card.querySelector(".mulbit-card__trailing").children];
        const { fontSize } = getComputedStyle(document.documentElement);
        // The words of the title are not broken.
        const longest = Math.min(parseFloat(fontSize) * 2.2, words(heading.firstElementChild).width - 1);
        if (heading.offsetWidth < longest) found.push(`"${trailing[0].textContent}" leaves the title of a card ${heading.offsetWidth}px`);
        // One that leaves it room, or is a single long word, does not cost the badge more than it has to.
        const label = card.closest("[data-short]") && trailing[0].querySelector(".mulbit-badge__label");
        if (label && (fontSize === "16px" ? label.scrollWidth > label.clientWidth : label.clientWidth < 20)) found.push(`"${label.textContent}" is cut to ${label.clientWidth}px beside "${heading.textContent}"`);
        if (trailing.some((each) => box(each).right > box(card).right + 0.5)) found.push(`"${trailing[0].textContent}" is out of its card`);
        if (trailing.some((each) => each.matches("button") && each.scrollWidth > each.clientWidth)) found.push("a button in a card is cut off");
      }
      for (const node of document.querySelectorAll(".mulbit-avatar__fallback, .mulbit-avatar__rest")) {
        const [given, got] = [node.closest("[class*=mulbit-avatar][style*=font-size]")?.style.fontSize, getComputedStyle(node).fontSize];
        if (given && given !== got) found.push(`the page gives an avatar letters of ${given}, and they are ${got}`);
      }
      for (const node of document.querySelectorAll("[data-hidden] *, li[hidden]")) if (box(node).width && !node.closest("[hidden]")) found.push(`${node.className.split(" ")[0]} is hidden and can be seen`);
      if (document.querySelector("[data-hidden]").offsetHeight || document.querySelector("li[hidden]").offsetHeight) found.push("what is hidden takes room");
      const wide = document.documentElement.scrollWidth - innerWidth;
      if (wide > 0) found.push(`the page is ${wide}px too wide`);
      return { found, beside };
    });
    for (const each of found.found) report(`${scene}, ${at}: ${each}`);
    if (width === 390 && size === "16px" && found.beside.long.below) report(`${scene}, ${at}: buttons have gone below the text although there is room beside it`);
    // A value beside a button is written in more lines, a field gets narrower. With large letters they need the whole line.
    for (const id of ["text-button", "link", "select-button"]) {
      const { below, share, end } = found.beside[id];
      if (size === "16px" && (below || share > 0.51 || Math.abs(end - 16) > 0.5)) report(`${scene}, ${at}: what stands at the end of "${id}" is not in its half of the row (${JSON.stringify(found.beside[id])})`);
      if (size === "32px" && !(below && share > 0.9)) report(`${scene}, ${at}: what stands at the end of "${id}" does not have the line below the text to itself (${JSON.stringify(found.beside[id])})`);
    }
    await page.close();
  }
  // What the browser hides itself, but may find, has its box.
  const page = await open(scene);
  const shown = await page.evaluate(() => {
    const node = document.querySelector("[data-hidden] > button");
    node.setAttribute("hidden", "until-found");
    return getComputedStyle(node).display;
  });
  if (shown === "none") report(`${scene}: what a search in the page may find cannot be found`);
  await page.close();
}

/** What is wrong with the pictures in cards: another shape than they are given, out of the card, over its text, or so high that the text is out of it. Also asked in other engines. */
export const wrongPictures = (page) =>
  page.evaluate(() => {
    const box = (node) => node.getBoundingClientRect();
    const out = [...document.querySelectorAll(".mulbit-card__heading")].flatMap((text) => {
      const down = box(text).bottom - box(text.closest(".mulbit-card__root")).bottom;
      return down > 0 ? [`so high that "${text.textContent}" ends ${down}px below its card`] : [];
    });
    const wrong = [...document.querySelectorAll("[style*='--mulbit-card-media-ratio']")].flatMap((node) => {
      const [picture, card, text] = [box(node), box(node.closest(".mulbit-card__root")), node.parentElement.querySelector(":scope > .mulbit-card__header .mulbit-card__heading")];
      const ratio = Number(node.style.getPropertyValue("--mulbit-card-media-ratio"));
      const name = `${picture.width}x${picture.height}`;
      if (Math.abs(picture.width / ratio - picture.height) > 1) return [`${name} and not ${ratio}`];
      if (picture.left < card.left - 0.5 || picture.right > card.right + 0.5) return [`${name} and sticks out of its card`];
      return text && Math.min(picture.right, box(text).right) - Math.max(picture.left, box(text).left) > 0.5 && Math.min(picture.bottom, box(text).bottom) - Math.max(picture.top, box(text).top) > 0.5 ? [`${name} and over "${text.textContent}"`] : [];
    });
    return [...out, ...wrong];
  });
async function checkCards({ open, report }) {
  const page = await open("card", {}, { width: 390, height: 900 });
  for (const each of await wrongPictures(page)) report(`card: a picture is ${each}`);
  await page.close();
}

/** How well the title can be read, at the worst of its spots. */
async function readable(page, { brightnessOf, ratio }) {
  const title = page.locator(".mulbit-top-navigation__title");
  const { clip, ink } = await title.evaluate((node) => {
    const range = document.createRange();
    range.selectNodeContents(node);
    const { x, y, width, height } = range.getBoundingClientRect();
    return { clip: { x, y, width, height }, ink: getComputedStyle(node).color };
  });
  await title.evaluate((node) => (node.style.visibility = "hidden"));
  const [letters, ...spots] = await brightnessOf(page, clip, ink);
  await title.evaluate((node) => (node.style.visibility = ""));
  return Math.min(...spots.map((spot) => ratio(letters, spot)));
}
async function checkTitle(tools) {
  const { open, report } = tools;
  for (const options of [{}, { align: "start" }, { subtitle: "1" }]) {
    for (const under of ["house", "tree"]) {
      for (const theme of ["light", "dark"]) {
        const page = await open(scene, { show: "bar", under, theme, ...options }, { width: 390, height: 500 });
        for (const y of [0, 60]) {
          await page.evaluate((y) => scrollTo(0, y), y);
          await page.waitForTimeout(900);
          const least = await readable(page, tools);
          // Its letters are large and bold.
          if (!(least >= 3)) report(`${scene}: over a ${under} (${theme}, ${JSON.stringify(options)}, scrolled by ${y}px) the title has only ${least.toFixed(2)}:1`);
        }
        await page.close();
      }
    }
  }
  const page = await open(scene, { show: "bar", under: "cards", theme: "light" }, { width: 390, height: 500 });
  // Something dark that is no wider than the title does not make the edge dark, not even for the frame in which it comes there.
  const flashes = await page.evaluate(async () => {
    const edge = document.querySelector(".mulbit-scroll-edge__root");
    let count = 0;
    scrollTo(0, 100);
    await new Promise((done) => setTimeout(done, 700));
    const observer = new MutationObserver(() => (count += Number(edge.hasAttribute("data-over-dark"))));
    observer.observe(edge, { attributeFilter: ["data-over-dark"] });
    for (let i = 0; i < 40; i++) {
      scrollBy(0, 8);
      await new Promise(requestAnimationFrame);
    }
    await new Promise((done) => setTimeout(done, 300));
    observer.disconnect();
    return count;
  });
  if (flashes) report(`${scene}: the edge is dark for a moment when a dark card comes under the title`);
  // And it leaves the rest of a white page white.
  await page.evaluate(() => scrollTo(0, 330));
  await page.waitForTimeout(900);
  const [, ...spots] = await tools.brightnessOf(page, { x: 70, y: 4, width: 30, height: 30 }, "red");
  if (Math.min(...spots) < 0.95) report(`${scene}: a dark card under the title makes the white page beside it grey (${Math.min(...spots).toFixed(2)})`);
  // The bar does without a title for a while, and has another one then.
  const back = page.getByRole("button", { name: "뒤로" });
  await page.evaluate(() => scrollTo(0, 0));
  for (let i = 0; i < 2; i++) await back.click();
  await page.waitForTimeout(600);
  if (!(await page.locator(".mulbit-scroll-edge__root[data-over-bright]").count())) report(`${scene}: the bar does not know what is behind a title that has come later`);
  await page.close();
  // Nothing else changes with the title, and no pointer is near.
  const corner = await open(scene, { show: "bar", under: "corner", align: "start", theme: "light" }, { width: 390, height: 500 });
  const edge = (state) => corner.waitForSelector(`.mulbit-scroll-edge__root[data-over-${state}]`, { state: "attached", timeout: 3000 }).then(() => true, () => false);
  if (!(await edge("dark"))) report(`${scene}: a short title over something dark is not white`);
  // All that is looked at when a page opens has been by then.
  await corner.waitForTimeout(1200);
  await corner.getByRole("button", { name: "뒤로" }).evaluate((node) => node.click());
  if (!(await edge("bright"))) report(`${scene}: a title that becomes longer stays white where the page is white`);
  await corner.close();
}

/** A dock follows the screen that has taken the place of the one before, also when that comes later, without the dock being drawn again. */
async function checkDock({ openOnPhone, report }) {
  for (const late of [false, true]) {
    const { page, drag } = await openOnPhone(scene, { show: "dock", ...(late ? { late: "1" } : {}) });
    const nav = () => page.evaluate(() => ({ small: document.querySelector("nav").hasAttribute("data-minimized"), edge: document.querySelector("nav > .mulbit-scroll-edge__root").style.getPropertyValue("--mulbit-scrolled") }));
    for (const [at, name] of [["home", "홈"], ["map", "지도"], ["me", "나"]]) {
      if (at !== "home") {
        await page.getByRole("link", { name }).or(page.getByRole("button", { name })).tap();
        await page.waitForTimeout(500);
      }
      const which = `${scene}: a screen that ${late ? "comes later" : at === "home" ? "is there" : "has taken the place of another"} (${at})`;
      await page.waitForSelector(`[data-screen=${at}]`);
      await drag({ x: 60, y: 420 }, [0, -240]);
      let now = await nav();
      if (!now.small) report(`${which}: the dock stays large while it scrolls down`);
      if (now.edge !== "1") report(`${which}: the edge under the dock is not there (${now.edge})`);
      await drag({ x: 60, y: 300 }, [0, 90]);
      now = await nav();
      if (now.small) report(`${which}: the dock stays small on the way up`);
      await page.waitForTimeout(600);
    }
    await page.close();
  }
  // Letters twice as large: the icons stay as they are, and so do the badges on them.
  for (const [show, icon] of [["dock", ".mulbit-bottom-navigation__icon"], ["drawer", ".mulbit-sidebar__icon"]]) {
    const { page } = await openOnPhone(scene, { show, rail: "1" }, show === "dock" ? 390 : 900);
    const covered = () => page.evaluate((icon) => {
      const boxes = (part) => [...document.querySelectorAll(part)].map((node) => node.getBoundingClientRect());
      return boxes("[class*=__badge] [class*=notification-badge__badge], [class*=__suffix] [class*=notification-badge__badge]").map((badge) =>
        boxes(icon).map((each) => Math.round((Math.max(0, Math.min(badge.right, each.right) - Math.max(badge.left, each.left)) * Math.max(0, Math.min(badge.bottom, each.bottom) - Math.max(badge.top, each.top)) * 100) / (each.width * each.height))));
    }, icon);
    const before = await covered();
    await letters(page, "32px");
    const after = await covered();
    if (!before.length || after.some((row, i) => row.some((share, j) => share > before[i][j] + 1))) report(`${scene}: with large letters the badges in the ${show} cover ${JSON.stringify(after)} percent of the icons, and ${JSON.stringify(before)} without`);
    await page.close();
  }
}

/** A sidebar keeps clear of the notch and of what else the screen has at its edges, and what stands beside it does so once. */
async function checkDrawer({ open, report }) {
  const phones = { upright: [390, 844, { top: 59, bottom: 34 }], "on its side": [700, 330, { left: 59, right: 59, bottom: 21 }], "on its side, with room": [844, 390, { left: 59, right: 59, bottom: 21 }] };
  for (const [name, [width, height, insets]] of Object.entries(phones)) {
    for (const [side, variant] of [["start", "floating"], ["end", "docked"], ["start", "docked"]]) {
      for (const dir of ["ltr", "rtl"]) {
        const page = await open(scene, { show: "drawer", side, variant }, { width, height }, { hasTouch: true });
        const input = await page.context().newCDPSession(page);
        await input.send("Emulation.setSafeAreaInsetsOverride", { insets });
        await page.evaluate((dir) => void (document.documentElement.dir = dir), dir);
        const which = `${scene}: ${variant} at the ${side}, ${dir}, on a phone ${name}`;
        if (width < 768) await page.locator("main button").first().tap();
        await page.waitForTimeout(1100);
        const found = await page.evaluate(({ top = 0, bottom = 0, left = 0, right = 0 }) => {
          const boxes = (part) => [...document.querySelectorAll(part)].map((node) => [node, node.getBoundingClientRect()]);
          const out = boxes(".mulbit-sidebar__title, .mulbit-sidebar__header button, .mulbit-sidebar__icon").filter(([, box]) => box.top < top || box.left < left || box.right > innerWidth - right);
          const [[, pane]] = boxes(".mulbit-sidebar__content");
          const [[, heading]] = boxes(".mulbit-top-navigation__title");
          const space = parseFloat(getComputedStyle(document.querySelector("[data-sidebar]")).getPropertyValue("--mulbit-sidebar-space"));
          const atLeft = pane.left < innerWidth / 2;
          const beside = space && Math.min(...boxes(".mulbit-top-navigation__title, .mulbit-top-navigation__trailing").map(([, box]) => (atLeft ? box.left - pane.right : pane.left - box.right)));
          return { out: out.map(([node]) => node.textContent || node.className.split(" ")[0]), beside, heading: heading.width, space, taken: atLeft ? pane.right : innerWidth - pane.left, last: innerHeight - bottom - boxes(".mulbit-sidebar__body")[0][1].bottom };
        }, insets);
        if (found.out.length) report(`${which}: ${found.out.join(", ")} is under what the screen keeps for itself`);
        if (found.last < -0.5) report(`${which}: what scrolls in it ends ${-found.last}px too low`);
        if (found.space && Math.abs(found.space - found.taken - (variant === "floating" ? 8 : 0)) > 0.5) report(`${which}: it takes ${found.taken}px and says ${found.space}px`);
        if (found.space && (found.beside < 8 || found.beside > 32)) report(`${which}: the bar beside it begins ${found.beside}px from it`);
        // Closed, nothing of it is left.
        await page.locator(".mulbit-sidebar__header button").tap();
        await page.waitForTimeout(1200);
        const left = await page.evaluate(() => {
          const pane = document.querySelector(".mulbit-sidebar__content")?.getBoundingClientRect();
          return pane ? Math.max(0, Math.min(innerWidth, pane.right + 40) - Math.max(0, pane.left - 40)) : 0;
        });
        if (left) report(`${which}: ${left}px of it can be seen when it is closed`);
        await page.close();
      }
    }
  }
  const page = await open(scene, { show: "drawer" }, { width: 900, height: 700 });
  for (const size of ["16px", "20px", "32px"]) {
    await letters(page, size);
    const cut = await page.evaluate(() => [...document.querySelectorAll("button.mulbit-sidebar__groupLabel")].filter((row) => row.lastElementChild.getBoundingClientRect().right > row.getBoundingClientRect().right).map((row) => row.textContent));
    if (cut.length) report(`${scene}: with letters of ${size} the arrow of "${cut.join('" and "')}" is out of its row`);
    // A label of several things has them at its two ends.
    const ends = await page.evaluate(() => [...document.querySelectorAll(".mulbit-sidebar__label:has(> :last-child)")].filter((label) => label.closest(".mulbit-sidebar__groupLabel")).map((label) => {
      const [row, last, arrow] = [label.parentElement, label.lastElementChild, label.nextElementSibling].map((node) => node?.getBoundingClientRect());
      return { name: label.textContent, off: (arrow ? arrow.left - 8 : row.right - 12) - last.right };
    }));
    if (ends.length !== 2 || ends.some(({ off }) => Math.abs(off) > 0.5)) report(`${scene}: with letters of ${size} what stands in the label of a group is not at its end (${JSON.stringify(ends)})`);
  }
  await page.close();
}

/** A drawer goes when the page becomes another one, by whatever way. */
async function checkWayBack({ openOnPhone, report }) {
  const { page } = await openOnPhone(scene, { show: "drawer" });
  const menu = page.locator("main button").first();
  const isOpen = () => page.evaluate(() => !!document.querySelector("[role=dialog][data-open]"));
  const wait = () => page.waitForTimeout(900);
  await menu.tap();
  await wait();
  await page.getByRole("link", { name: "orders" }).tap();
  await wait();
  if (await isOpen()) report(`${scene}: the drawer stays when an item in it has been pressed`);
  await menu.tap();
  await wait();
  if (!(await isOpen())) report(`${scene}: the drawer does not open on the second page`);
  await page.goBack();
  await wait();
  if (await isOpen()) report(`${scene}: the drawer stays on the way back`);
  // Nothing of that is left for the next time.
  await menu.tap();
  await wait();
  if (!(await isOpen())) report(`${scene}: the drawer does not open again after the way back`);
  await page.close();
}

/** A dock that only gets smaller does so around its middle, with all that stands beside it and over it, and answers a finger where it is seen. */
async function checkScaledDock({ openOnPhone, middleOf, report }) {
  const phone = "bottom-navigation-phone";
  const { page, drag } = await openOnPhone(phone, { mode: "scale", value: "home" });
  const look = () => page.evaluate(() => {
    const box = (part) => document.querySelector(`.mulbit-bottom-navigation__${part}`).getBoundingClientRect();
    const [dock, accessory, search] = [box("dock"), box("accessory"), box("search")];
    return { share: dock.width / document.querySelector(".mulbit-bottom-navigation__dock").offsetWidth, middle: dock.top + dock.height / 2, across: (dock.left + search.right) / 2, gaps: [dock.top - accessory.bottom, search.left - dock.right].map(Math.round).join(), chosen: document.querySelector("[aria-current=page] .mulbit-bottom-navigation__label").textContent };
  });
  const down = async () => {
    await drag({ x: 60, y: 420 }, [0, -240]);
    await page.waitForTimeout(700);
    return look();
  };
  const whole = await look();
  const small = await down();
  if (Math.abs(small.share - 0.84) > 0.005) report(`${phone}: after scrolling down the dock has ${small.share} of its size`);
  if (Math.abs(small.middle - whole.middle) > 0.6 || Math.abs(small.across - whole.across) > 0.6) report(`${phone}: the smaller dock has moved from ${whole.across}, ${whole.middle} to ${small.across}, ${small.middle}`);
  if (whole.gaps !== "8,8" || small.gaps !== "7,7") report(`${phone}: around the dock there are ${whole.gaps}px, and ${small.gaps}px while it is smaller`);
  await drag({ x: 60, y: 300 }, [0, 90]);
  await page.waitForTimeout(700);
  if ((await look()).share !== 1) report(`${phone}: the dock stays smaller on the way up`);
  // An item is hit where it is seen, and the mark goes along with the finger.
  await down();
  const item = (name) => page.getByRole("button", { name, exact: true });
  const last = await middleOf(item("보관함"));
  await page.touchscreen.tap(last.x, last.y);
  await page.waitForTimeout(700);
  const tapped = await look();
  if (tapped.chosen !== "보관함" || tapped.share !== 1) report(`${phone}: a tap on the last item of the smaller dock leads to ${tapped.chosen}, with the dock at ${tapped.share}`);
  await down();
  const [from, to] = [await middleOf(item("보관함")), await middleOf(item("새 음악"))];
  let off = Infinity;
  await drag(from, [to.x - from.x, 0], async () => {
    off = await page.evaluate((x) => {
      const { left, width } = document.querySelector("[data-drop-lens]").getBoundingClientRect();
      return left + width / 2 - x;
    }, to.x);
  });
  await page.waitForTimeout(900);
  const dragged = await look();
  if (Math.abs(off) > 6) report(`${phone}: the drop of the smaller dock is ${off}px beside the finger`);
  if (dragged.chosen !== "새 음악") report(`${phone}: the drop of the smaller dock is put down on ${dragged.chosen}`);
  // The search has all of the row.
  await down();
  const search = await middleOf(item("검색"));
  await page.touchscreen.tap(search.x, search.y);
  await page.waitForTimeout(1000);
  const { right, height } = await page.evaluate(() => document.querySelector(".mulbit-bottom-navigation__search").getBoundingClientRect());
  if (Math.abs(right - 370) > 1 || Math.abs(height - 48) > 1) report(`${phone}: the search of a smaller dock ends at ${right}px and is ${height}px high`);
  await page.close();
}

export const checks = {
  card: checkCards,
  "bottom-navigation-phone": checkScaledDock,
  async [scene](tools) {
    await checkRows(tools);
    await checkTitle(tools);
    await checkDock(tools);
    await checkDrawer(tools);
    await checkWayBack(tools);
  },
};
