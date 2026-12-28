"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";

/** Words the components bring along themselves, mostly names for screen readers. */
export interface Labels {
  /** The language that days are written in, such as "ko-KR". */
  locale: string;
  close: string;
  clear: string;
  remove: string;
  back: string;
  search: string;
  loading: string;
  increase: string;
  decrease: string;
  previousPage: string;
  nextPage: string;
  page: (page: number) => string;
  pagination: string;
  notifications: string;
  unread: string;
  confirm: string;
  cancel: string;
  required: string;
  noResults: string;
  /** The button that opens the list of a field one can also write in. */
  showOptions: string;
  calendar: string;
  previousMonth: string;
  nextMonth: string;
  /** What the title of a calendar does, read out after the month. */
  chooseMonth: string;
  year: string;
  month: string;
  /** Said with the first day of several. */
  rangeStart: string;
  /** Said with the last day of several. */
  rangeEnd: string;
  resize: string;
  sidebar: string;
  /** The lower end of a range. */
  minimum: string;
  /** The upper end of a range. */
  maximum: string;
  /** What kind of input it is, after its name. */
  numberField: string;
  /** How many characters there is room for. */
  limit: (max: number) => string;
  /** Said when more characters are written than there is room for. */
  overLimit: (over: number) => string;
}

export const koLabels: Labels = {
  locale: "ko-KR",
  close: "닫기",
  clear: "지우기",
  remove: "지우기",
  back: "뒤로",
  search: "검색",
  loading: "불러오는 중",
  increase: "늘리기",
  decrease: "줄이기",
  previousPage: "이전 페이지",
  nextPage: "다음 페이지",
  page: (page) => `${page}페이지`,
  pagination: "페이지 이동",
  notifications: "알림",
  unread: "새 소식 있음",
  confirm: "확인",
  cancel: "취소",
  required: "필수",
  noResults: "결과가 없어요",
  showOptions: "목록 열기",
  calendar: "달력",
  previousMonth: "이전 달",
  nextMonth: "다음 달",
  chooseMonth: "연도와 월 고르기",
  year: "연도",
  month: "월",
  rangeStart: "시작",
  rangeEnd: "끝",
  resize: "크기 조절",
  sidebar: "사이드바",
  minimum: "최솟값",
  maximum: "최댓값",
  numberField: "숫자 입력",
  limit: (max) => `최대 ${max}자`,
  overLimit: (over) => `${over}자를 줄여주세요`,
};

export const enLabels: Labels = {
  locale: "en-US",
  close: "Close",
  clear: "Clear",
  remove: "Remove",
  back: "Back",
  search: "Search",
  loading: "Loading",
  increase: "Increase",
  decrease: "Decrease",
  previousPage: "Previous page",
  nextPage: "Next page",
  page: (page) => `Page ${page}`,
  pagination: "Pagination",
  notifications: "Notifications",
  unread: "New activity",
  confirm: "Confirm",
  cancel: "Cancel",
  required: "Required",
  noResults: "No results",
  showOptions: "Show options",
  calendar: "Calendar",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  chooseMonth: "Choose year and month",
  year: "Year",
  month: "Month",
  rangeStart: "start",
  rangeEnd: "end",
  resize: "Resize",
  sidebar: "Sidebar",
  minimum: "Minimum",
  maximum: "Maximum",
  numberField: "Number field",
  limit: (max) => `Up to ${max} characters`,
  overLimit: (over) => (over === 1 ? "1 character too many" : `${over} characters too many`),
};

const LabelsContext = createContext<Labels>(koLabels);

export interface LabelsProviderProps {
  /** Replaces the words that are given and keeps the others. */
  labels: Partial<Labels>;
  children?: ReactNode;
}

/** Changes the built-in words for everything inside. Korean is the default; `enLabels` is ready-made. */
export function LabelsProvider({ labels, children }: LabelsProviderProps) {
  const outer = useContext(LabelsContext);
  const value = useMemo(() => ({ ...outer, ...labels }), [outer, labels]);
  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>;
}

export const useLabels = () => useContext(LabelsContext);
