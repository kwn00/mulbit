import { Menu, snackbar } from "@mulbit/react";
import { ChevronDown, Copy, Link, List } from "../icons.tsx";
import type { Page } from "../manifest.ts";

async function copy(text: string | Promise<string>, done: string) {
  try {
    await navigator.clipboard.writeText(await text);
    snackbar(done);
  } catch {
    snackbar.error("복사하지 못했어요");
  }
}

/** In the slim site all pages are in one file, one after the other. */
const SLIM = import.meta.env.MODE === "slim";

async function markdownOf(page: Page): Promise<string> {
  if (!SLIM) return (await fetch(`./llms/${page.slug}.md`)).text();
  const all = await (await fetch("./llms-full.txt")).text();
  return `${all.split("\n---\n\n").find((each) => each.startsWith(`# ${page.title}\n`)) ?? all}`;
}

/** The page for a reader that is a machine. */
export function PageActions({ page }: { page: Page }) {
  const file = SLIM ? "./llms-full.txt" : `./llms/${page.slug}.md`;
  return (
    <Menu.Root>
      <Menu.Trigger className="page-actions">
        Markdown <ChevronDown width="14" height="14" />
      </Menu.Trigger>
      <Menu.Content align="end">
        <Menu.Item prefixIcon={<Copy />} onClick={() => void copy(markdownOf(page), "문서를 복사했어요")}>
          내용 복사
        </Menu.Item>
        <Menu.Item prefixIcon={<Link />} onClick={() => void copy(new URL(file, location.href).href, "링크를 복사했어요")}>
          링크 복사
        </Menu.Item>
        <Menu.LinkItem prefixIcon={<List />} href={file}>
          Markdown 열기
        </Menu.LinkItem>
      </Menu.Content>
    </Menu.Root>
  );
}
