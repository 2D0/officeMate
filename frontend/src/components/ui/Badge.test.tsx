import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { Badge } from "@/components/ui/Badge";
import { classesOfSlot } from "@/utils/classesOf";

const TONES = [
  { tone: "plain", classes: ["bg-fill", "text-ink"] },
  { tone: "brand", classes: ["bg-brand-soft", "text-brand-ink"] },
  { tone: "wait", classes: ["bg-wait-soft", "text-wait-ink"] },
  { tone: "ok", classes: ["bg-ok-soft", "text-ok-ink"] },
  { tone: "danger", classes: ["bg-danger-soft", "text-danger-ink"] },
] as const;

test.each(TONES)("tone $tone 은 옅은 바탕에 같은 색의 진한 글자를 쓴다", ({ tone, classes }) => {
  expect(classesOfSlot(renderToStaticMarkup(<Badge tone={tone}>대기</Badge>), "badge")).toEqual(expect.arrayContaining([...classes]));
});

test("tone을 주지 않으면 plain이고 글자를 그대로 보인다", () => {
  const html = renderToStaticMarkup(<Badge>직원</Badge>);
  expect(classesOfSlot(html, "badge")).toEqual(expect.arrayContaining([...TONES[0].classes]));
  expect(html).toContain(">직원</span>");
});
