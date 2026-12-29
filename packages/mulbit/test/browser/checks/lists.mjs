/** How the row looks that Enter chooses, and one that cannot be chosen. The ring is drawn in the row and has a colour, or it is none. */
const look = (page) =>
  page.evaluate(() => {
    const row = document.querySelector("[role=option][data-highlighted]");
    const off = document.querySelector("[role=option][data-disabled]");
    if (!row) return {};
    const { outlineStyle, outlineWidth, outlineOffset, outlineColor } = getComputedStyle(row);
    const ring = outlineStyle === "solid" && outlineWidth === "2px" && outlineOffset === "-2px" && !/, 0\)$/.test(outlineColor);
    return { name: row.textContent, ring: ring && outlineColor, color: getComputedStyle(row).color, off: off && getComputedStyle(off).color };
  });
/** The colour a system keyword has on this page. */
const system = (page, name) =>
  page.evaluate((name) => {
    const probe = document.body.appendChild(document.createElement("i"));
    probe.style.color = name;
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, name);

const press = async (page, locator) => {
  const { x, y, width, height } = await locator.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.waitForTimeout(80);
  await page.mouse.up();
  await page.waitForTimeout(500);
};
const key = async (page, name) => {
  await page.keyboard.press(name);
  await page.waitForTimeout(400);
};
const size = { width: 1000, height: 900 };

/** That one sees the row the keyboard is on, and that a pointer draws no ring. */
async function checkRows(scene, { open, report }) {
  const field = (page) => page.getByTestId("city");
  for (const [name, options, device] of [["light", {}, {}], ["dark", { theme: "dark" }, {}], ["more contrast", {}, { contrast: "more" }]]) {
    const page = await open(scene, options, size, device);
    await field(page).focus();
    await key(page, "ArrowDown");
    await key(page, "ArrowDown");
    const byKey = await look(page);
    if (!byKey.ring) report(`${scene}/${name}: no ring on ${byKey.name}, where the arrow keys are`);
    await page.getByRole("option").nth(3).hover();
    await page.waitForTimeout(200);
    const then = await look(page);
    if (then.name === byKey.name || then.ring) report(`${scene}/${name}: the ring goes along with a pointer to ${then.name}`);
    await key(page, "Escape");
    await page.evaluate(() => document.activeElement.blur());
    await press(page, field(page));
    await page.getByRole("option").nth(3).hover();
    await page.waitForTimeout(200);
    const under = await look(page);
    if (!under.name || under.ring) report(`${scene}/${name}: a ring on ${under.name} under a pointer`);
    await page.close();
  }
  const page = await open(scene, {}, size, { forcedColors: "active" });
  await field(page).focus();
  await key(page, "ArrowDown");
  const { color, off } = await look(page);
  if (color !== (await system(page, "HighlightText"))) report(`${scene}: with forced colours the row the keyboard is on is ${color}`);
  if (off && off !== (await system(page, "GrayText"))) report(`${scene}: with forced colours what cannot be chosen is ${off}`);
  await page.close();
}

async function checkSelect(tools) {
  await checkRows("select", tools);
  // A finger is no keyboard either.
  const page = await tools.open("select", {}, { width: 390, height: 700 }, { hasTouch: true, isMobile: true });
  await page.getByTestId("city").tap();
  await page.waitForTimeout(600);
  const { name, ring } = await look(page);
  if (!name || ring) tools.report(`select: a ring on ${name} after a tap`);
  await page.close();
}

async function checkCombobox(tools) {
  const { open, report } = tools;
  await checkRows("combobox", tools);
  // While one types, the first row is marked. Who wants more contrast sees that as well.
  for (const [options, device, expected] of [[{}, {}, false], [{ contrast: "more" }, {}, true], [{}, { contrast: "more" }, true]]) {
    const page = await open("combobox", options, size, device);
    await page.getByTestId("city").focus();
    await page.keyboard.type("ㄷ");
    await page.waitForTimeout(400);
    const { name, ring } = await look(page);
    if (name !== "대구" || !!ring !== expected) report(`combobox: typing marks ${name} ${ring ? "with" : "without"} a ring (${JSON.stringify({ ...options, ...device })})`);
    await page.close();
  }
  const forced = await open("combobox", {}, size, { forcedColors: "active" });
  await forced.getByTestId("airport").focus();
  await key(forced, "ArrowDown");
  const { off } = await look(forced);
  if (off !== (await system(forced, "GrayText"))) report(`combobox: with forced colours what cannot be chosen is ${off}`);
  await forced.close();
  // Enter comes before the answer to the second letter. It must not choose from the answer to the first.
  const page = await open("combobox", {}, size);
  const server = page.getByTestId("server");
  await server.evaluate((input) => {
    const form = document.createElement("form");
    form.addEventListener("submit", (event) => (event.preventDefault(), (window.sent = true)));
    const field = input.closest(".mulbit-field__root");
    field.replaceWith(form);
    form.append(field);
  });
  await server.focus();
  await page.keyboard.type("서");
  await page.waitForTimeout(1000);
  await page.keyboard.type("귀");
  await page.waitForTimeout(100);
  await key(page, "Enter");
  const early = await server.inputValue();
  if (early !== "서귀" || (await page.evaluate(() => window.sent))) report(`combobox: Enter before the answer makes "서귀" to "${early}"${(await page.evaluate(() => window.sent)) ? " and sends the form" : ""}`);
  await page.waitForTimeout(800);
  await key(page, "Enter");
  const late = await server.inputValue();
  if (late !== "서귀포") report(`combobox: Enter after the answer makes "서귀" to "${late}"`);
  await page.close();
}

export const checks = { select: checkSelect, combobox: checkCombobox };
