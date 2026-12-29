/** Which panes are not as dark or as light as `data-behind` around them says, once they have had time to turn. */
async function wrongIn(page) {
  const wrong = () =>
    page.evaluate(() =>
      [...document.querySelectorAll(".mulbit-glass")].flatMap((node) => {
        const { behind } = node.closest("[data-behind]").dataset;
        return (node.dataset.mulbitTheme ?? "light") === behind ? [] : `${node.textContent} is not ${behind}`;
      }),
    );
  // A busy machine turns them later.
  for (let i = 0; i < 12 && (i < 3 || (await wrong()).length); i++) await page.waitForTimeout(500);
  return wrong();
}

/** That glass sees a shade over a part of its element, two of them, that of a layer which holds it, drawings and the rows of a table. */
async function checkParts({ open, report }) {
  for (const show of ["parts", "under"]) {
    const page = await open("behind", { bg: "plain", show }, { width: 390, height: 860 });
    if (show === "under") await page.evaluate(() => scrollTo(0, 600));
    for (const each of await wrongIn(page)) report(`behind/${show}: ${each}`);
    await page.close();
  }
}

/** That a button which is only there under the pointer comes back right after the cover behind it has changed, and with the shade it came with. */
async function checkTile({ open, report }) {
  const page = await open("behind", { bg: "plain", show: "tile" }, { width: 390, height: 700 });
  await page.waitForTimeout(1000);
  const theme = () => page.evaluate(() => document.querySelector(".play .mulbit-glass").dataset.mulbitTheme ?? "light");
  const press = async (x, y) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(90);
    await page.mouse.up();
  };
  const next = await page.getByRole("button", { name: "다음 곡" }).boundingBox();
  await press(60, 142);
  await page.waitForTimeout(700);
  if ((await theme()) !== "light") report("behind/tile: the button is dark over a light cover");
  for (const cover of ["dark", "light", "dark"]) {
    await press(next.x + 20, next.y + 8);
    await page.waitForTimeout(1500);
    // Not onto the button, which would look for itself.
    await page.mouse.move(300, 60);
    await page.waitForTimeout(60);
    if ((await theme()) !== cover) report(`behind/tile: the button comes back ${await theme()} over a ${cover} cover`);
    await page.waitForTimeout(400);
  }
  await page.goto(`${page.url()}&shade`);
  await page.waitForTimeout(1500);
  await press(60, 142);
  for (let i = 0; i < 40 && (await theme()) !== "dark"; i++) await page.waitForTimeout(100);
  for (let i = 0; i < 3; i++) {
    await page.mouse.move(300, 600);
    await page.waitForTimeout(1500);
    await page.mouse.move(300, 60);
    await page.waitForTimeout(60);
    if ((await theme()) !== "dark") report("behind/tile: glass that comes with a dark shade is light");
  }
  await page.close();
}

export const checks = {
  behind: async (tools) => {
    await checkParts(tools);
    await checkTile(tools);
  },
};
