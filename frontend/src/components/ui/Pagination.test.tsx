import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";

import { Pagination } from "@/components/ui/Pagination";

function rendered(page: number, pageCount: number) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <Pagination label="쪽 이동" page={page} pageCount={pageCount} pathOfPage={(one) => `/leave?page=${one}`} previous="이전" next="다음" />
    </MemoryRouter>,
  );
}

test("한 쪽뿐이면 아무것도 보이지 않는다", () => {
  expect(rendered(1, 1)).toBe("");
});

test("첫 쪽에서는 이전을 누를 수 없고 다음은 다음 쪽 주소다", () => {
  const html = rendered(1, 3);

  expect(html).toMatch(/<button[^>]*disabled[^>]*>이전<\/button>/);
  expect(html).toContain('href="/leave?page=2"');
  expect(html).toContain("1 / 3");
});

test("마지막 쪽에서는 다음을 누를 수 없고 이전은 앞 쪽 주소다", () => {
  const html = rendered(3, 3);

  expect(html).toMatch(/<button[^>]*disabled[^>]*>다음<\/button>/);
  expect(html).toContain('href="/leave?page=2"');
});
