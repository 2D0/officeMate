import { expect, test } from "vitest";

import { cn } from "@/utils/cn";

test("글자 크기 토큰과 글자 색 토큰은 둘 다 남는다", () => {
  expect(cn("text-body", "text-ink")).toBe("text-body text-ink");
});

test("같은 종류의 둥글기 토큰은 뒤의 것만 남는다", () => {
  expect(cn("rounded-control", "rounded-card")).toBe("rounded-card");
});

test("거짓 값은 빠지고 같은 종류의 바탕 색은 뒤의 것만 남는다", () => {
  expect(cn("bg-fill", false, "bg-brand-soft")).toBe("bg-brand-soft");
});

test("숫자 간격과 이름 붙은 간격은 종류가 달라 둘 다 남는다", () => {
  expect(cn("p-4", "gap-inner")).toBe("p-4 gap-inner");
});
