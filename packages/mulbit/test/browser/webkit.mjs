/**
 * Pictures of scenes in WebKitGTK, the engine of Safari on Linux:
 *
 *   node test/browser/webkit.mjs <scene>[,<scene>…] [--out dir] [--port 5231] [--size 900x700] [--dpr 2] [--theme light]
 *                                [--hold "<selector>"] [--drag 60]
 *
 * It needs `webkit2gtk-driver`, `libwebkitgtk-6.0-4` and `xvfb` from the system. `--hold` presses the middle of the
 * first element that matches, for the lens it lifts, and `--drag` takes it that many px to the side.
 *
 * WebKitGTK draws letters on glass with a blurred shadow behind them. Safari does not.
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createServer } from "vite";

const args = process.argv.slice(2);
const opt = (name, otherwise) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : otherwise);
const port = opt("port", "5231");
const [width, height] = opt("size", "900x700").split("x").map(Number);
const dpr = Number(opt("dpr", "2"));
const out = path.resolve(opt("out", "test-results"));
const later = (ms) => new Promise((done) => setTimeout(done, ms));

process.env.SCENE_PORT = port;
const server = await createServer({ configFile: path.join(import.meta.dirname, "vite.config.ts"), logLevel: "silent" });
await server.listen(Number(port));

const env = { ...process.env, GDK_SCALE: String(dpr), LIBGL_ALWAYS_SOFTWARE: "1", WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: "1" };
for (const name of Object.keys(env)) if (/proxy/i.test(name)) delete env[name];
const driverPort = Number(port) + 1000;
const screen = `-screen 0 ${(width + 200) * dpr}x${(height + 200) * dpr}x24`;
const driver = spawn("xvfb-run", ["-a", "-s", screen, "WebKitWebDriver", `--port=${driverPort}`], { env, detached: true, stdio: "ignore" });
const ask = async (method, route, body) => {
  const answer = await fetch(`http://127.0.0.1:${driverPort}${route}`, { method, headers: { "content-type": "application/json" }, body: body && JSON.stringify(body) });
  const { value } = await answer.json();
  if (!answer.ok) throw new Error(value.message ?? JSON.stringify(value));
  return value;
};

/** Runs in the page. */
const hold = `
  const [selector, far] = arguments;
  const node = document.querySelector(selector);
  if (!node) return selector + " is not there";
  for (const name of ["setPointerCapture", "releasePointerCapture"]) Element.prototype[name] = () => {};
  const { left, top, width, height } = node.getBoundingClientRect();
  const at = (x) => ({ bubbles: true, cancelable: true, composed: true, pointerId: 1, isPrimary: true, button: 0, buttons: 1, pointerType: "touch", clientX: left + width / 2 + x, clientY: top + height / 2 });
  node.dispatchEvent(new PointerEvent("pointerdown", at(0)));
  if (far) for (let i = 1; i <= 6; i++) document.dispatchEvent(new PointerEvent("pointermove", at((far * i) / 6)));`;

let session;
try {
  for (let i = 0; i < 50; i++) {
    if (await fetch(`http://127.0.0.1:${driverPort}/status`).then(() => true, () => false)) break;
    await later(200);
  }
  const { sessionId } = await ask("POST", "/session", {
    capabilities: { alwaysMatch: { "webkitgtk:browserOptions": { binary: `/usr/lib/${process.arch === "arm64" ? "aarch64" : "x86_64"}-linux-gnu/webkitgtk-6.0/MiniBrowser`, args: ["--automation"] } } },
  });
  session = `/session/${sessionId}`;
  await ask("POST", `${session}/window/rect`, { width, height });
  mkdirSync(out, { recursive: true });
  for (const scene of args[0].split(",")) {
    await ask("POST", `${session}/url`, { url: `http://127.0.0.1:${port}/?scene=${scene}&theme=${opt("theme", "light")}` });
    await later(3000);
    if (opt("hold")) {
      const problem = await ask("POST", `${session}/execute/sync`, { script: hold, args: [opt("hold"), Number(opt("drag", "0"))] });
      if (problem) console.log(problem);
      await later(1500);
    }
    const file = path.join(out, `${scene}-webkit.png`);
    writeFileSync(file, Buffer.from(await ask("GET", `${session}/screenshot`), "base64"));
    console.log(file);
  }
} finally {
  if (session) await ask("DELETE", session).catch(() => {});
  try {
    process.kill(-driver.pid);
  } catch {}
  await server.close();
}
