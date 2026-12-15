import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

test("제목, 설명, 할 일 버튼을 이 순서로 보인다", () => {
  const html = renderToStaticMarkup(
    <EmptyState title="신청한 휴가가 없어요" note="아래 버튼으로 신청해 보세요.">
      <Button>휴가 신청</Button>
    </EmptyState>,
  );
  expect(html).toContain('data-slot="empty-state"');
  expect(html.indexOf("신청한 휴가가 없어요")).toBeLessThan(html.indexOf("아래 버튼으로"));
  expect(html.indexOf("아래 버튼으로")).toBeLessThan(html.indexOf("<button"));
});

test("설명을 주지 않으면 제목만 보인다", () => {
  expect(renderToStaticMarkup(<EmptyState title="없어요" />).match(/<p/g)).toHaveLength(1);
});
