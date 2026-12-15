import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, expect, test } from "vitest";

import { lint, reportedLines } from "./lint-samples";

const plugin = fileURLToPath(new URL("ui-rules.js", import.meta.url));
const sampleFolder = mkdtempSync(join(tmpdir(), "ui-rules-"));

const samples = [
  {
    rule: "ui(token-classes)",
    file: "token-classes.tsx",
    passes: [
      'import { cva } from "class-variance-authority";',
      'import { cn } from "@/utils/cn";',
      'export const plain = <p className="bg-surface text-ink" />;',
      'export const body = <p className="text-body text-center" />;',
      'export const control = <p className="rounded-control" />;',
      'export const pill = <p className="rounded-full" />;',
      'export const gaps = <p className={cn("p-4 gap-inner", "hover:bg-fill")} />;',
      'export const icon = <p className="has-[>svg]:px-3" />;',
      'export const tones = cva("inline-flex", { variants: { tone: { plain: "bg-fill text-ink" } }, defaultVariants: { tone: "plain" } });',
      'export const label = "bg-[#ff9500] 는 class가 아닌 글자에서는 잡지 않는다";',
    ],
    reported: [
      'export const hex = <p className="bg-[#ff9500]" />;',
      'export const pixels = <p className="p-[13px]" />;',
      'export const variable = <p className="bg-(--x)" />;',
      'export const faded = <p className="bg-brand/50" />;',
      'export const darkOnly = <p className="dark:bg-ink" />;',
      'export const noOutline = <p className="outline-none" />;',
      'export const hiddenOutline = <p className={cn("outline-hidden")} />;',
      'export const small = <p className="text-sm" />;',
      'export const red = <p className="bg-red-500" />;',
      'export const medium = <p className="rounded-md" />;',
      'export const inline = <p style={{ color: "red" }} />;',
      'export const sizes = cva("inline-flex", { variants: { size: { small: "text-sm" } } });',
    ],
  },
];

afterAll(() => rmSync(sampleFolder, { recursive: true }));

test.each(samples)("$rule 은 어긴 줄만 알리고 나머지 줄은 지나간다", ({ rule, file, passes, reported }) => {
  const reports = reportedLines(join(sampleFolder, file), [...passes, ...reported], "ui");
  expect(reports).toEqual(reported.map((source) => ({ code: rule, source })));
});

test("플러그인 파일도 앱의 린트를 통과한다", () => {
  expect(lint(plugin)).toEqual([]);
});
