import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import * as z from "zod";

const oxlint = fileURLToPath(new URL("../node_modules/oxlint/bin/oxlint", import.meta.url));
const config = fileURLToPath(new URL("../.oxlintrc.json", import.meta.url));

const reportSchema = z.object({
  diagnostics: z.array(z.object({ code: z.string(), labels: z.array(z.object({ span: z.object({ line: z.number() }) })) })),
});

export function lint(target: string) {
  const { stdout } = spawnSync(process.execPath, [oxlint, "--config", config, "--format", "json", target], { encoding: "utf8" });
  return reportSchema.parse(JSON.parse(stdout)).diagnostics;
}

export function reportedLines(target: string, lines: readonly string[], plugin: string) {
  writeFileSync(target, `${lines.join("\n")}\n`);
  return lint(target)
    .filter(({ code }) => code.startsWith(`${plugin}(`))
    .flatMap(({ code, labels }) => labels.map(({ span }) => ({ line: span.line, code })))
    .toSorted((left, right) => left.line - right.line)
    .map(({ line, code }) => ({ code, source: lines[line - 1] }));
}
