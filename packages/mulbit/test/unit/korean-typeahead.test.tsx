import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Avatar } from "../../src/components/avatar/index.ts";
import { Menu } from "../../src/components/menu/index.ts";
import { beginsWith, initialsOf, keysOf } from "../../src/utils/korean-typeahead.ts";

describe("the letters of a label", () => {
  it("has the initial consonants, doubled ones too, and leaves out the spaces", () => {
    expect(initialsOf("복제")).toBe("ㅂㅈ");
    expect(initialsOf("빠른 실행")).toBe("ㅃㄹㅅㅎ");
    expect(initialsOf("꾸미기 싸기 짜기 떼기")).toBe("ㄲㅁㄱㅆㄱㅉㄱㄸㄱ");
    expect(initialsOf("PDF로 저장")).toBe("PDFㄹㅈㅈ");
    expect(initialsOf("힣")).toBe("ㅎ");
  });

  it("has the keys that write it, two for what is typed with two", () => {
    expect(keysOf("복제")).toBe("ㅂㅗㄱㅈㅔ");
    expect(keysOf("값과 의")).toBe("ㄱㅏㅂㅅㄱㅗㅏㅇㅡㅣ");
    expect(keysOf("힣가")).toBe("ㅎㅣㅎㄱㅏ");
  });

  it("knows whether a label begins with what was typed", () => {
    for (const typed of ["ㅂ", "ㅂㅈ", "ㅂㅗ", "ㅂㅗㄱㅈ", "ㅂㅗㄱㅈㅔ", "복"]) expect(beginsWith("복제", typed), typed).toBe(true);
    for (const typed of ["", "ㅈ", "ㅃ", "ㅂㅂ", "ㅂㅈㅎ", "ㅗ"]) expect(beginsWith("복제", typed), typed).toBe(false);
    // The name of a file from a Mac, with its syllables taken apart.
    expect(beginsWith("복제".normalize("NFD"), "ㅂㅈ")).toBe(true);
  });
});

describe("in a menu", () => {
  afterEach(() => vi.restoreAllMocks());
  const key = (key: string, more = {}) => fireEvent.keyDown(document.activeElement!, { key, ...more });
  const focused = () => document.activeElement?.textContent;
  /** So that the next letter begins a search of its own. */
  const pause = () => new Promise((done) => setTimeout(done, 780));
  const show = async (children: ReactNode, props?: Menu.ContentProps) => {
    render(
      <Menu.Root>
        <Menu.Trigger>편집</Menu.Trigger>
        <Menu.Content {...props}>{children}</Menu.Content>
      </Menu.Root>,
    );
    screen.getByRole("button").focus();
    fireEvent.click(screen.getByRole("button"));
    const menu = await screen.findByRole("menu", { name: "편집" });
    await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true));
  };
  const rows = (
    <>
      <Menu.Item>공유</Menu.Item>
      <Menu.Item>복제</Menu.Item>
      <Menu.Item disabled>비공개</Menu.Item>
      <Menu.Item>보관</Menu.Item>
      <Menu.Item>빠른 실행</Menu.Item>
      <Menu.Item>Rename</Menu.Item>
    </>
  );

  it("finds a row by its initial consonants, and the next one with the same letter again", async () => {
    await show(rows);
    key("ㅂ");
    expect(focused()).toBe("복제");
    expect(document.activeElement).toHaveAttribute("data-highlighted");
    // Not the one that cannot be used.
    key("ㅂ");
    expect(focused()).toBe("보관");
    key("ㅂ");
    expect(focused()).toBe("복제");
    await pause();
    key("Shift");
    key("ㅃ");
    expect(focused()).toBe("빠른 실행");
  });

  it("goes on with a search and begins a new one after a pause", async () => {
    await show(rows);
    key("ㅂ");
    key("ㄱ");
    expect(focused()).toBe("보관");
    await pause();
    key("ㄱ");
    key("ㅗ");
    key("ㅇ");
    expect(focused()).toBe("공유");
    // Letters that lead nowhere do not make it jump about.
    key("ㅂ");
    expect(focused()).toBe("공유");
  });

  it("goes through all rows with the same letter pressed over and over, one that begins with it twice too", async () => {
    const regions = ["강원", "경기", "경남", "광주", "대구"];
    await show(regions.map((name) => <Menu.Item key={name}>{name}</Menu.Item>));
    screen.getByRole("menuitem", { name: "대구" }).focus();
    const seen = Array.from({ length: 6 }, () => (key("ㄱ"), focused()));
    expect(seen).toEqual(["강원", "경기", "경남", "광주", "강원", "경기"]);
    // Another letter goes on with the word from there.
    key("ㄴ");
    expect(focused()).toBe("경남");
    await pause();
    // Twice is a word where there is one.
    screen.getByRole("menuitem", { name: "광주" }).focus();
    key("ㄱ");
    key("ㄱ");
    expect(focused()).toBe("경기");
  });

  describe("with icons that have letters", () => {
    const row = (name: string) => screen.getByRole("menuitem", { name });
    /** A shortcut ends a search, and the next letter begins one of its own. */
    const find = (letters: string) => {
      key("c", { ctrlKey: true });
      for (const letter of letters) key(letter);
    };

    it("finds a row by its name alone", async () => {
      await show(
        <>
          <Menu.Item prefixIcon="🍐">배</Menu.Item>
          <Menu.Item prefixIcon={<Avatar fallback="김" />}>김가람</Menu.Item>
          <Menu.Item prefixIcon={<Avatar fallback="김" alt="김여울" />}>김여울</Menu.Item>
          <Menu.Item prefixIcon="🍎">사과</Menu.Item>
          <Menu.Item>🇰🇷 한국</Menu.Item>
          <Menu.Item>
            <Avatar fallback="이" /> 정하늘
          </Menu.Item>
        </>,
      );
      find("ㄱㅇㅇ");
      expect(row("김여울")).toHaveFocus();
      find("ㅅ");
      expect(row("사과")).toHaveFocus();
      find("ㅎ");
      expect(row("🇰🇷 한국")).toHaveFocus();
      find("ㅈ");
      expect(focused()).toContain("정하늘");
    });

    it("finds it by Latin letters and numbers too", async () => {
      await show(
        <>
          <Menu.Item prefixIcon={<b>A</b>} suffix="⌘P">Plum</Menu.Item>
          <Menu.Item prefixIcon="🍏">Apple</Menu.Item>
          <Menu.CheckboxItem prefixIcon="🍋">{2} Lemons</Menu.CheckboxItem>
        </>,
      );
      key("a");
      await waitFor(() => expect(row("Apple")).toHaveFocus());
      await pause();
      key("p");
      await waitFor(() => expect(row("Plum")).toHaveFocus());
      await pause();
      key("2");
      await waitFor(() => expect(screen.getByRole("menuitemcheckbox")).toHaveFocus());
    });
  });

  it("takes a space for a part of the search, and leaves Latin letters and shortcuts alone", async () => {
    const run = vi.fn();
    await show(<><Menu.Item onClick={run}>빠른 실행</Menu.Item><Menu.Item>빠른 보기</Menu.Item>{rows}</>);
    key("ㅃ");
    key("ㄹ");
    key(" ");
    key("ㅂ");
    expect(focused()).toBe("빠른 보기");
    expect(run).not.toHaveBeenCalled();
    key("ㅂ", { metaKey: true });
    expect(focused()).toBe("빠른 보기");
    key("r");
    await waitFor(() => expect(focused()).toBe("Rename"));
  });

  it("looks at the label that a row was given, and keeps to its own menu", async () => {
    const seen = vi.fn();
    await show(
      <>
        <Menu.Item label="나중에">읽을 목록</Menu.Item>
        <Menu.Item>노트</Menu.Item>
        <Menu.Sub defaultOpen>
          <Menu.SubTrigger>모음</Menu.SubTrigger>
          <Menu.SubContent>
            <Menu.Item>녹음</Menu.Item>
            <Menu.Item>누리</Menu.Item>
          </Menu.SubContent>
        </Menu.Sub>
      </>,
      { onKeyDownCapture: seen },
    );
    key("ㄴ");
    expect(focused()).toBe("노트");
    key("ㄴ");
    expect(focused()).toBe("읽을 목록");
    expect(seen).toHaveBeenCalledTimes(2);
    (await screen.findByRole("menuitem", { name: "녹음" })).focus();
    key("ㄴ");
    expect(focused()).toBe("누리");
  });

  it("never acts on what is written in an input", async () => {
    await show(<><input aria-label="찾기" />{rows}</>);
    screen.getByRole("textbox").focus();
    key("ㅂ");
    expect(screen.getByRole("textbox")).toHaveFocus();
  });
});
