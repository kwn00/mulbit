import path from "node:path";
import { defineConfig } from "vite";

const parts = "accordion alert-dialog avatar button checkbox checkbox-group collapsible combobox dialog direction-provider drawer field fieldset input menu merge-props number-field popover progress radio radio-group select separator slider switch tabs toast toggle toggle-group toolbar tooltip use-render";

export default defineConfig({
  // Named up front: a dependency found late would reload the page in the middle of a test, with two Reacts.
  optimizeDeps: {
    include: ["react", "react-dom", "react-dom/client", "react/jsx-dev-runtime", "clsx", ...parts.split(" ").map((part) => `@base-ui/react/${part}`)],
  },
  root: import.meta.dirname,
  // One server per caller: agents and scripts that run at the same time must not share a cache.
  cacheDir: path.join(import.meta.dirname, "../../.cache/vite", process.env.SCENE_PORT ?? "5230"),
  server: { port: Number(process.env.SCENE_PORT ?? 5230), strictPort: true, host: "127.0.0.1", hmr: false },
});
