/** That a command is run once when it is pressed with a mouse, after a press that has opened the menu and took its time. */
async function checkMenuPress({ open, report }) {
  const page = await open("menu", {}, { width: 800, height: 700 });
  await page.evaluate(() => {
    window.runs = 0;
    addEventListener("click", ({ target }) => target.closest("[role=menuitem]") && window.runs++, true);
  });
  const press = async (locator, held) => {
    const { x, y, width, height } = await locator.boundingBox();
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.down();
    await page.waitForTimeout(held);
    await page.mouse.up();
  };
  for (const held of [30, 90, 250]) {
    await page.evaluate(() => (window.runs = 0));
    await press(page.getByRole("button", { name: "편집" }), held);
    await page.waitForTimeout(500);
    if (!(await page.getByRole("menu").count())) report(`menu: it does not stay open after a press of ${held}ms`);
    await press(page.getByRole("menuitem", { name: "복제" }), 60);
    await page.waitForTimeout(500);
    const runs = await page.evaluate(() => window.runs);
    if (runs !== 1) report(`menu: after a press of ${held}ms one press on a row runs it ${runs} times`);
  }
  // A press that goes on to a row and ends there chooses it.
  await page.evaluate(() => (window.runs = 0));
  const { x, y } = await page.getByRole("button", { name: "편집" }).boundingBox();
  await page.mouse.move(x + 20, y + 20);
  await page.mouse.down();
  await page.waitForTimeout(400);
  const row = await page.getByRole("menuitem", { name: "복제" }).boundingBox();
  await page.mouse.move(row.x + 40, row.y + 20, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const runs = await page.evaluate(() => window.runs);
  if (runs !== 1) report(`menu: a press that ends on a row runs it ${runs} times`);
  await page.close();
}

export const checks = { menu: checkMenuPress };
