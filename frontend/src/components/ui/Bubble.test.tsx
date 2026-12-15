import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { Bubble, BubbleList } from "@/components/ui/Bubble";
import { classesOfSlot } from "@/utils/classesOf";

test("내 말은 오른쪽에 브랜드 색으로, 상대의 말은 왼쪽에 바탕색으로 보인다", () => {
  const mine = classesOfSlot(renderToStaticMarkup(<Bubble side="mine">질문</Bubble>), "bubble");
  const theirs = classesOfSlot(renderToStaticMarkup(<Bubble>답</Bubble>), "bubble");

  expect(mine).toEqual(expect.arrayContaining(["self-end", "bg-brand-soft", "text-brand-ink"]));
  expect(theirs).toEqual(expect.arrayContaining(["self-start", "bg-surface", "text-ink"]));
});

test("말풍선 목록은 순서가 있는 목록이다", () => {
  expect(
    renderToStaticMarkup(
      <BubbleList>
        <Bubble>답</Bubble>
      </BubbleList>,
    ),
  ).toMatch(/^<ol[^>]*><li[^>]*>답<\/li><\/ol>$/);
});
