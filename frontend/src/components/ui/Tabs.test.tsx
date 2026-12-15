import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/Tabs";
import { classesOfSlot } from "@/utils/classesOf";

function leaveTabs() {
  return renderToStaticMarkup(
    <Tabs defaultValue="mine">
      <TabsList>
        <TabsTab value="mine">내 신청</TabsTab>
        <TabsTab value="team">팀 신청</TabsTab>
      </TabsList>
      <TabsPanel value="mine">내 신청 목록</TabsPanel>
      <TabsPanel value="team">팀 신청 목록</TabsPanel>
    </Tabs>,
  );
}

test("탭 목록과 탭은 tablist와 tab 역할을 갖는다", () => {
  const html = leaveTabs();
  expect(html).toContain('role="tablist"');
  expect(html.match(/role="tab"/g)).toHaveLength(2);
});

test("처음 고른 탭만 선택되어 있고 그 내용만 보인다", () => {
  const html = leaveTabs();
  expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
  expect(html).toMatch(/<button[^>]*aria-selected="true"[^>]*>내 신청<\/button>/);
  expect(html).toContain("내 신청 목록");
  expect(html).not.toContain("팀 신청 목록");
});

test("탭은 누르기 쉬운 높이이고 고른 탭은 흰 바탕으로 보인다", () => {
  expect(classesOfSlot(leaveTabs(), "tabs-tab")).toEqual(expect.arrayContaining(["h-touch", "data-active:bg-surface", "data-active:text-ink"]));
});
