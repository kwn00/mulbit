/**
 * Scenes to look at and to test in a real browser, one file each in `scenes/`:
 *   /?scene=action-button&theme=dark&bg=reef&refraction=off&transparency=reduced&contrast=more
 */
import { type ComponentType, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../css/styles.css";

const scenes = import.meta.glob<{ default: ComponentType }>("./scenes/*.tsx");
const query = new URLSearchParams(location.search);
const name = query.get("scene") ?? "";
const html = document.documentElement;
html.setAttribute("data-mulbit-theme", query.get("theme") ?? "light");
for (const setting of ["refraction", "transparency", "contrast"]) {
  const value = query.get(setting);
  if (value) html.setAttribute(`data-mulbit-${setting}`, value);
}
const bg = query.get("bg") ?? (query.get("theme") === "dark" ? "dusk" : "dawn");
document.body.style.cssText = `margin:0;min-height:100vh;font-family:var(--mulbit-font-family-sans);color:var(--mulbit-color-fg-neutral);background:${
  bg === "plain" ? "var(--mulbit-color-bg-layer-basement)" : `url(/${bg}.webp) center/cover fixed`
}`;

const root = createRoot(document.getElementById("root")!);
const load = scenes[`./scenes/${name}.tsx`];
if (load) {
  const { default: Scene } = await load();
  root.render(
    <StrictMode>
      <Scene />
    </StrictMode>,
  );
  html.setAttribute("data-ready", "");
} else {
  root.render(
    <ul>
      {Object.keys(scenes).map((path) => {
        const id = path.slice(9, -4);
        return (
          <li key={id}>
            <a href={`?scene=${id}`}>{id}</a>
          </li>
        );
      })}
    </ul>,
  );
}
