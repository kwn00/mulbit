import { readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import mdx from "@mdx-js/rollup";
import rehypeShiki from "@shikijs/rehype";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import { defineConfig, type Plugin } from "vite";
import { exampleCode } from "./plugins/examples.ts";
import { headingIds } from "./plugins/headings.ts";

/**
 * `vite build --mode slim` makes a site of fewer files, for hosts that take only so many: the font is one file and
 * not ninety-two, and so is the Markdown of the pages.
 */
const WHOLE_FONT = `@font-face{font-family:"Pretendard Variable";font-weight:45 920;font-style:normal;font-display:swap;src:url("../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2") format("woff2")}`;
const SEARCH = "Mulbit(물빛) 문서 사이트. React용 리퀴드 글래스 디자인시스템의 유리 재질, 디자인 토큰, 컴포넌트를 실제로 움직이는 예제와 코드로 보여줍니다. 왼쪽 목록에서 컴포넌트를 고르고, 배경과 굴절을 바꿔 보고, 코드를 복사할 수 있습니다.";
const slim = (): Plugin => ({
  name: "slim",
  apply: (_, { mode }) => mode === "slim",
  enforce: "pre",
  load: (id) => (/[\\/]css[\\/]styles\.css$/.test(id) ? readFileSync(id, "utf8").replace('@import "./pretendard.css";', "") + WHOLE_FONT : null),
  transformIndexHtml: () => [{ tag: "meta", attrs: { name: "claude:search", content: SEARCH }, injectTo: "head" }],
  closeBundle() {
    const out = path.join(import.meta.dirname, "dist-slim");
    rmSync(path.join(out, "llms"), { recursive: true, force: true });
    const index = path.join(out, "llms.txt");
    writeFileSync(index, readFileSync(index, "utf8").replace(/\(([^)]*)llms\/[\w-]+\.md\)/g, "($1llms-full.txt)"));
  },
});

const pkg = path.join(import.meta.dirname, "../packages/mulbit");
const parts = "accordion alert-dialog avatar button checkbox checkbox-group combobox dialog direction-provider drawer field fieldset input menu merge-props number-field popover progress radio radio-group select separator slider switch tabs toast toggle toggle-group toolbar tooltip use-render";

export default defineConfig(({ mode }) => ({
  // Relative, so that the built site works from any folder of any static host.
  base: "./",
  cacheDir: path.join(import.meta.dirname, ".cache/vite", process.env.DOCS_PORT ?? "5173"),
  plugins: [
    slim(),
    exampleCode(),
    {
      enforce: "pre",
      ...mdx({
        providerImportSource: undefined,
        remarkPlugins: [remarkGfm, remarkFrontmatter, remarkMdxFrontmatter],
        rehypePlugins: [headingIds, [rehypeShiki, { themes: { light: "github-light-default", dark: "github-dark-default" }, defaultColor: false, parseMetaString: (meta: string) => { const title = /title="([^"]+)"/.exec(meta)?.[1]; return title ? { title } : {}; } }]],
      }),
    },
  ],
  resolve: {
    // The site runs on the source of the package: what it shows is what is being worked on.
    alias: [
      { find: /^@mulbit\/react$/, replacement: path.join(pkg, "src/index.ts") },
      { find: /^@mulbit\/react\/vars$/, replacement: path.join(pkg, "src/generated/vars.ts") },
      { find: /^@mulbit\/react\/(.+\.css)$/, replacement: path.join(pkg, "css/$1") },
    ],
    dedupe: ["react", "react-dom", "@base-ui/react"],
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime", ...parts.split(" ").map((part) => `@base-ui/react/${part}`)],
  },
  server: { port: Number(process.env.DOCS_PORT ?? 5173), strictPort: true, host: "127.0.0.1", hmr: process.env.DOCS_HMR === "off" ? false : undefined },
  build: {
    outDir: mode === "slim" ? "dist-slim" : "dist",
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        // Without a hash a new version of the slim site has the same files as the last.
        ...(mode === "slim" ? { entryFileNames: "assets/[name].js", chunkFileNames: "assets/[name].js", assetFileNames: "assets/[name][extname]" } : {}),
        // One file for a page with its examples and their code: they are always wanted together. The small
        // pictures of the overview are the exception, as they come from every page.
        codeSplitting: {
          groups: [
            // Named before the pages, or the first page that uses a component would keep it for itself.
            { name: "mulbit", test: /packages[\\/]mulbit[\\/]src[\\/](?!glass[\\/](life|own|adapt|sense|paint|ground|touch|recede)|utils[\\/]pop-out)|node_modules[\\/].*(@base-ui|@floating-ui|clsx|reselect)/, priority: 4 },
            { name: "react", test: /node_modules[\\/].*(react|react-dom|scheduler)[\\/]/, priority: 3 },
            { name: "thumbnails", test: /examples[\\/][\w-]+[\\/]thumbnail\.tsx$/, priority: 2 },
            {
              name: (id) => {
                const match = /docs[\\/](?:examples[\\/]([\w-]+)[\\/]|content[\\/][\w-]+[\\/]([\w-]+)\.mdx)/.exec(id);
                return match ? `page-${match[1] ?? match[2]}` : null;
              },
              priority: 1,
            },
          ],
        },
      },
    },
  },
}));
