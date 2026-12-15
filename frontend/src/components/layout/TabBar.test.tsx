import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";

import { TabBar } from "@/components/layout/TabBar";
import { TAB } from "@/constants/messages";
import { TABS, findTab, pathOfTab, tabIdSchema, tabOfPath } from "@/constants/tabs";

function tabBarHtml(current: (typeof TABS)[number]["id"]) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <TabBar current={current} />
    </MemoryRouter>,
  );
}

test("탭은 휴가, 회의실, 조직, 챗봇, 더보기 다섯 개다", () => {
  expect(TABS.map((tab) => [tab.id, tab.label])).toEqual([
    ["leave", TAB.leave],
    ["rooms", TAB.rooms],
    ["people", TAB.people],
    ["chat", TAB.chat],
    ["more", TAB.more],
  ]);
});

test("주소의 탭 이름으로 탭을 찾고, 없는 이름은 찾지 못한다", () => {
  expect(findTab("rooms")?.label).toBe(TAB.rooms);
  expect(findTab("nothing")).toBeUndefined();
});

test("탭 줄은 탭마다 그 주소로 가는 링크를 그리고, 지금 탭만 표시한다", () => {
  const html = tabBarHtml("rooms");
  for (const tab of TABS) expect(html).toContain(`href="/${tab.id}"`);
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  expect(html).toMatch(/<a[^>]*href="\/rooms"[^>]*aria-current="page"|<a[^>]*aria-current="page"[^>]*href="\/rooms"/);
});

test("탭 줄은 지금 탭의 순서를 적어 유리 렌즈가 그 탭 아래로 가게 한다", () => {
  const html = tabBarHtml("people");
  expect(html).toContain('data-current="2"');
  expect(html.match(/data-slot="tab-lens"/g)).toHaveLength(1);
  expect(html).toMatch(/data-slot="tab-lens"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-slot="tab-lens"/);
});

test("주소의 첫 칸으로 지금 탭을 찾고, 탭이 아닌 주소에서는 찾지 못한다", () => {
  expect(tabOfPath("/rooms")?.id).toBe("rooms");
  expect(tabOfPath("/rooms/some-room")?.id).toBe("rooms");
  expect(tabOfPath("/login")).toBeUndefined();
  expect(tabOfPath("/")).toBeUndefined();
});

test("탭의 주소는 탭 이름 앞에 /를 붙인 것이고, 그 주소로 같은 탭을 찾는다", () => {
  expect(pathOfTab("rooms")).toBe("/rooms");
  for (const tab of TABS) expect(tabOfPath(pathOfTab(tab.id))?.id).toBe(tab.id);
});

test("탭 이름 스키마는 다섯 탭의 이름만 받는다", () => {
  for (const tab of TABS) expect(tabIdSchema.parse(tab.id)).toBe(tab.id);
});

test("탭 이름 스키마는 빈 글자, 없는 이름, 글자가 아닌 값을 거르고, findTab은 그 값으로 탭을 찾지 못한다", () => {
  for (const value of ["", "nothing", "Rooms", 1, null, undefined]) {
    expect(tabIdSchema.safeParse(value).success).toBe(false);
    expect(findTab(value)).toBeUndefined();
  }
});
