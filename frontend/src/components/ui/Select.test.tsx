import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";

import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { classesOfTag } from "@/utils/classesOf";

const LEAVE_KINDS = [
  { value: "annual", label: "연차" },
  { value: "half", label: "반차" },
];

test("고른 값의 이름을 보이고 폼에는 그 값을 보낸다", () => {
  const html = renderToStaticMarkup(<Select label="휴가 종류" name="kind" items={LEAVE_KINDS} defaultValue="half" />);
  expect(html).toContain("반차");
  expect(html).toMatch(/<input[^>]*name="kind"[^>]*value="half"|<input[^>]*value="half"[^>]*name="kind"/);
});

test("고른 값이 없으면 안내 글을 보인다", () => {
  expect(renderToStaticMarkup(<Select label="휴가 종류" items={LEAVE_KINDS} placeholder="골라 주세요" />)).toContain("골라 주세요");
});

test("화면에 붙으면 라벨이 여는 버튼의 이름이 된다", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  await act(async () => root.render(<Select label="휴가 종류" items={LEAVE_KINDS} />));

  const trigger = container.querySelector('[role="combobox"]');
  const labelId = trigger?.getAttribute("aria-labelledby") ?? "";
  expect(labelId).not.toBe("");
  expect(container.querySelector(`[id="${labelId}"]`)?.textContent).toBe("휴가 종류");

  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

test("여는 버튼은 입력 칸과 높이, 둥글기, 테두리가 같다", () => {
  const triggerClasses = classesOfTag(renderToStaticMarkup(<Select label="휴가 종류" items={LEAVE_KINDS} />), "button");
  const inputClasses = classesOfTag(renderToStaticMarkup(<TextField label="이름" />), "input");
  for (const shared of ["h-control", "rounded-control", "border-ink-soft", "bg-surface"]) {
    expect(triggerClasses).toContain(shared);
    expect(inputClasses).toContain(shared);
  }
});
