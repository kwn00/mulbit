import { type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode, Suspense, useRef } from "react";
import { Callout } from "@mulbit/react";
import { ArrowRight, Check } from "../icons.tsx";
import { BY_SLUG, PAGES } from "../manifest.ts";
import { NAV } from "../nav.ts";
import { linkTo, useRoute } from "../router.ts";
import { CopyButton } from "./copy.tsx";
import { Example, exampleOf, useNear } from "./example.tsx";
import { Install, Run } from "./install.tsx";
import { Stage } from "./stage.tsx";
import { Palette, Props, Prose, Spec, Tokens } from "./tables.tsx";
import { Wide } from "./wide.tsx";

/** `title="vite.config.ts"` after the language of a code block names its file. */
function Pre({ title, ...props }: HTMLAttributes<HTMLPreElement>) {
  const ref = useRef<HTMLPreElement>(null);
  return (
    <div className="code">
      {title && <div className="code-title">{title}</div>}
      <pre {...props} ref={ref} tabIndex={0} />
      <CopyButton text={() => ref.current?.textContent?.trim() ?? ""} />
    </div>
  );
}

function Code({ children, className, ...props }: HTMLAttributes<HTMLElement>) {
  const short = typeof children === "string" && children.length < 26;
  return (
    <code {...props} className={short ? "whole" : className}>
      {children}
    </code>
  );
}

const Table = (props: HTMLAttributes<HTMLTableElement>) => (
  <Wide>
    <table {...props} />
  </Wide>
);

/** Links to other pages are written as `#slug` in the text, which the router understands as it is. */
function A({ href = "", ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a href={href} {...props} />;
}

function heading(Tag: "h2" | "h3") {
  return function Heading({ id = "", children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
    const { slug } = useRoute();
    return (
      <Tag id={id} {...props}>
        {children}
        <a className="anchor" href={linkTo(slug, id)} aria-label="이 제목의 링크">
          #
        </a>
      </Tag>
    );
  };
}

function UseWhen({ use, avoid }: { use: string[]; avoid: string[] }) {
  return (
    <div className="use-when">
      <div>
        <p>이럴 때 쓰세요</p>
        <ul>
          {use.map((each) => (
            <li key={each}><Prose text={each} /></li>
          ))}
        </ul>
      </div>
      <div data-avoid>
        <p>이럴 때는 쓰지 마세요</p>
        <ul>
          {avoid.map((each) => (
            <li key={each}><Prose text={each} /></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Side({ name, text, bad, bg }: { name: string; text: string; bad?: boolean; bg?: Parameters<typeof Stage>[0]["bg"] }) {
  const [ref, near] = useNear<HTMLElement>();
  const Shown = exampleOf(name);
  return (
    <figure ref={ref} data-bad={bad || undefined}>
      <Stage height={220} padding={20} bg={bg}>
        <Suspense fallback={null}>{near && <Shown />}</Suspense>
      </Stage>
      <figcaption>
        <strong>{bad ? "Don't" : "Do"}</strong>
        <Prose text={text} />
      </figcaption>
    </figure>
  );
}

function DoDont({ doExample, dontExample, bg, ...text }: { do: string; dont: string; doExample: string; dontExample: string; bg?: Parameters<typeof Stage>[0]["bg"] }) {
  return (
    <div className="do-dont">
      <Side name={doExample} text={text.do} bg={bg} />
      <Side name={dontExample} text={text.dont} bg={bg} bad />
    </div>
  );
}

const Note = ({ tone = "informative", title, children }: { tone?: "informative" | "warning" | "critical" | "positive"; title?: string; children: ReactNode }) => (
  <Callout className="note" tone={tone} title={title} description={children} />
);

function Card({ href, title, children }: { href: string; title: string; children?: ReactNode }) {
  return (
    <a className="link-card" href={href}>
      <strong>
        {title} <ArrowRight width="16" height="16" />
      </strong>
      {children && <span>{children}</span>}
    </a>
  );
}
const Cards = ({ children }: { children: ReactNode }) => <div className="link-cards">{children}</div>;

const PICTURES: Record<string, Parameters<typeof Stage>[0]["bg"]> = { Foundation: "mist", Actions: "dawn", Inputs: "leaf", Navigation: "reef", Overlays: "dusk", Display: "mist", Feedback: "reef-night" };

function Tile({ slug, group }: { slug: string; group: string }) {
  const [ref, near] = useNear<HTMLAnchorElement>("200px");
  const page = BY_SLUG.get(slug);
  const bg = PICTURES[group] ?? "mist";
  if (!page) return null;
  const Shown = exampleOf(`${slug}/thumbnail`);
  return (
    <a className="tile" href={linkTo(slug)} ref={ref}>
      <span className="tile-stage" inert data-mulbit-theme={bg === "dusk" || bg === "reef-night" ? "dark" : "light"} style={{ backgroundImage: `url("./bg/${bg}.webp")` }}>
        <Suspense fallback={null}>{near && <Shown />}</Suspense>
      </span>
      <strong>{page.title}</strong>
      <span>{page.description}</span>
    </a>
  );
}

/** Every component, working, in the groups of the navigation. */
function ComponentGrid() {
  return NAV.find((section) => section.id === "components")!.groups.filter((group) => group.title).map((group) => (
    <section key={group.title} className="tiles">
      <h2>{group.title}</h2>
      <div>
        {group.pages.map((slug) => (
          <Tile key={slug} slug={slug} group={group.title!} />
        ))}
      </div>
    </section>
  ));
}

/** The pages of a section as cards. */
function PageCards({ section }: { section: string }) {
  return (
    <Cards>
      {PAGES.filter((page) => page.section === section && page.slug !== section).map((page) => (
        <Card key={page.slug} href={linkTo(page.slug)} title={page.title}>
          {page.description}
        </Card>
      ))}
    </Cards>
  );
}

const Steps = ({ children }: { children: ReactNode }) => <div className="steps">{children}</div>;
const Yes = () => <Check className="yes" width="18" height="18" aria-label="지원" />;

export const MDX = {
  a: A, pre: Pre, code: Code, table: Table, h2: heading("h2"), h3: heading("h3"),
  Example, Stage, Props, Spec, Tokens, Palette, UseWhen, DoDont, Install, Run, Note, Card, Cards, ComponentGrid, PageCards, Steps, Yes,
};
