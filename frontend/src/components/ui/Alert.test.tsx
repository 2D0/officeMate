import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { Alert } from "@/components/ui/Alert";
import { classesOfSlot } from "@/utils/classesOf";

test("danger 알림은 바로 읽어 주는 alert이고 위험 색을 쓴다", () => {
  const html = renderToStaticMarkup(<Alert tone="danger">불러오지 못했어요.</Alert>);
  expect(html).toContain('role="alert"');
  expect(classesOfSlot(html, "alert")).toEqual(expect.arrayContaining(["bg-danger-soft", "text-danger-ink"]));
});

test.each(["plain", "ok", "wait"] as const)("tone %s 알림은 하던 일을 끊지 않는 status다", (tone) => {
  expect(renderToStaticMarkup(<Alert tone={tone}>가입했어요.</Alert>)).toContain('role="status"');
});

test("tone을 주지 않으면 흰 바탕 카드다", () => {
  expect(classesOfSlot(renderToStaticMarkup(<Alert>안내</Alert>), "alert")).toEqual(expect.arrayContaining(["bg-surface", "text-ink", "rounded-card"]));
});
