import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/Sheet";
import { classesOfSlot } from "@/utils/classesOf";

function leaveSheet() {
  return (
    <Sheet>
      <SheetTrigger tone="solid">휴가 신청</SheetTrigger>
      <SheetContent title="휴가 신청" note="날짜를 골라 주세요.">
        <SheetClose>닫기</SheetClose>
      </SheetContent>
    </Sheet>
  );
}

function buttonNamed(name: string) {
  const button = [...document.querySelectorAll("button")].find((candidate) => candidate.textContent === name);
  if (!button) throw new Error(`${name} 버튼이 없다`);
  return button;
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  document.body.innerHTML = '<div id="root"></div>';
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("여는 버튼을 누르기 전에는 시트가 없고, 누르면 제목과 설명이 있는 대화상자가 열린다", async () => {
  const root = createRoot(document.querySelector("#root") ?? document.body);
  await act(async () => root.render(leaveSheet()));
  expect(document.querySelector('[data-slot="sheet"]')).toBeNull();

  await act(async () => buttonNamed("휴가 신청").click());

  const sheet = document.querySelector('[data-slot="sheet"]');
  expect(sheet?.getAttribute("role")).toBe("dialog");
  expect(sheet?.textContent).toContain("날짜를 골라 주세요.");
  expect(document.querySelector('[data-slot="sheet-backdrop"]')).not.toBeNull();
  await act(async () => root.unmount());
});

test("여는 버튼과 닫는 버튼은 버튼 부품과 같은 모양이다", async () => {
  const root = createRoot(document.querySelector("#root") ?? document.body);
  await act(async () => root.render(leaveSheet()));
  await act(async () => buttonNamed("휴가 신청").click());

  expect(classesOfSlot(buttonNamed("휴가 신청").outerHTML, "button")).toEqual(expect.arrayContaining(["h-control", "rounded-control", "bg-brand"]));
  expect(classesOfSlot(buttonNamed("닫기").outerHTML, "button")).toEqual(expect.arrayContaining(["h-control", "rounded-control", "bg-fill"]));
  await act(async () => root.unmount());
});

test("시트는 화면 아래에 붙고 위쪽 모서리만 둥글다", async () => {
  const root = createRoot(document.querySelector("#root") ?? document.body);
  await act(async () => root.render(leaveSheet()));
  await act(async () => buttonNamed("휴가 신청").click());

  expect(classesOfSlot(document.body.innerHTML, "sheet")).toEqual(expect.arrayContaining(["fixed", "bottom-0", "rounded-t-sheet", "bg-surface"]));
  await act(async () => root.unmount());
});
