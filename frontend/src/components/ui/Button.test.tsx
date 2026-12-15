import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";

import { Button, LinkButton } from "@/components/ui/Button";

const TONES = [
  { tone: "plain", classes: ["bg-fill", "text-ink"] },
  { tone: "tinted", classes: ["bg-brand-soft", "text-brand-ink"] },
  { tone: "solid", classes: ["bg-brand", "text-on-solid"] },
] as const;

function classesOf(html: string) {
  return /class="([^"]*)"/.exec(html)?.[1]?.split(" ") ?? [];
}

test("받은 className의 둥글기가 원래 둥글기를 대신하고 data-slot이 붙는다", () => {
  const html = renderToStaticMarkup(<Button className="rounded-card">저장</Button>);
  expect(html).toContain('data-slot="button"');
  expect(classesOf(html)).toContain("rounded-card");
  expect(classesOf(html)).not.toContain("rounded-control");
});

test.each(TONES)("tone $tone 은 그 바탕과 글자 색을 쓴다", ({ tone, classes }) => {
  expect(classesOf(renderToStaticMarkup(<Button tone={tone}>저장</Button>))).toEqual(expect.arrayContaining([...classes]));
});

test("tone을 주지 않으면 plain이다", () => {
  expect(classesOf(renderToStaticMarkup(<Button>저장</Button>))).toEqual(expect.arrayContaining([...TONES[0].classes]));
});

test("LinkButton은 버튼과 같은 모양의 링크다", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <LinkButton to="/signup" tone="tinted">
        회원가입
      </LinkButton>
    </MemoryRouter>,
  );
  expect(html).toMatch(/<a[^>]*href="\/signup"/);
  expect(html).toContain('data-slot="button"');
  expect(classesOf(html)).toEqual(expect.arrayContaining(["h-control", "rounded-control", "bg-brand-soft", "text-brand-ink"]));
});
