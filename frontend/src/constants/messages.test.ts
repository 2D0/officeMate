import { expect, test } from "vitest";

const componentSources = import.meta.glob<string>(["/src/**/*.tsx", "!/src/**/*.test.tsx"], {
  query: "?raw",
  import: "default",
  eager: true,
});

const HANGUL = /[가-힣]/;

function isScreenText(line: string) {
  return HANGUL.test(line) && !line.includes("throw new Error(");
}

test("컴포넌트 파일은 화면 글을 직접 쓰지 않고 constants/messages.ts에서 가져온다", () => {
  const sources = Object.entries(componentSources);
  expect(sources.length).toBeGreaterThan(10);
  const problems = sources.flatMap(([path, source]) =>
    source
      .split("\n")
      .filter(isScreenText)
      .map((line) => `${path}: ${line.trim()}`),
  );
  expect(problems).toEqual([]);
});
