import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, expect, test } from "vitest";

import { lint, reportedLines } from "./lint-samples";

const plugin = fileURLToPath(new URL("code-rules.js", import.meta.url));
const sampleFolder = mkdtempSync(join(tmpdir(), "code-rules-"));

const samples = [
  {
    rule: "code(no-comments)",
    file: "comments.ts",
    passes: [
      "#!/usr/bin/env node",
      '"use client";',
      '/// <reference types="node" />',
      "// @ts-check",
      "// @ts-nocheck",
      "// @ts-expect-error",
      "export const first = 1;",
      "// @ts-ignore",
      "export const second = 2;",
      "/* oxlint-disable no-console */",
      "/* oxlint-enable no-console */",
      "// oxlint-disable-next-line no-console",
      "export const third = 3; // oxlint-disable-line no-console",
      "// eslint-disable-next-line no-console",
      'export const marker = "// 문자열 안의 글은 주석이 아니다";',
      '/** @type {import("next").NextConfig} */',
      "export const nextConfig = {};",
    ],
    reported: [
      "// 사람에게 하는 설명",
      "/* 블록 설명 */",
      "/** 함수가 하는 일을 적은 독스트링 */",
      "export const fourth = 4; // 줄 끝의 설명",
      "// TODO 나중에 고친다",
      "// ts-expect-error 처럼 보이지만 @ 가 없다",
      "/** @param {string} name 에디터가 읽는 @type 이 아니다 */",
    ],
  },
  {
    rule: "code(no-return-type)",
    file: "return-types.ts",
    passes: [
      "export function add(left: number, right: number) { return left + right; }",
      'export function isText(value: unknown): value is string { return typeof value === "string"; }',
      'export const isCount = (value: unknown): value is number => typeof value === "number";',
      'export function assertText(value: unknown): asserts value is string { if (typeof value !== "string") throw new TypeError("글자가 아니다"); }',
      "export type Reader = (path: string) => Promise<string>;",
      "export interface Store { read(key: string): string }",
      "export declare function parse(text: string): unknown;",
      "export function pick(value: string): string;",
      "export function pick(value: unknown) { return value; }",
    ],
    reported: [
      "export function double(value: number): number { return value * 2; }",
      "export const triple = (value: number): number => value * 3;",
      "export const half = function (value: number): number { return value / 2; };",
      "export const shape = { area(side: number): number { return side * side; } };",
      "export class Counter { next(current: number): number { return current + 1; } }",
      'export async function load(): Promise<string> { return "x"; }',
    ],
  },
  {
    rule: "code(no-initialized-variable-type)",
    file: "variable-types.ts",
    passes: [
      "let cached: string | undefined;",
      "export declare const version: string;",
      'export const tabs = ["menus", "memo"] as const;',
      "export const limits = { max: 3 } satisfies Record<string, number>;",
      'export function greet(name: string, mark: string = "!") { return name + mark; }',
      "for (const tab of tabs) cached = tab;",
      "export const current = cached;",
    ],
    reported: [
      "export const count: number = 1;",
      'export let label: string = "a";',
      "export const chunks: Buffer[] = [];",
      "export const { max }: { max: number } = limits;",
    ],
  },
  {
    rule: "code(no-intersection-type)",
    file: "intersection-types.ts",
    passes: [
      "export interface Named { name: string }",
      "export interface Aged { age: number }",
      "export interface Person extends Named, Aged {}",
      "export type NamedOrAged = Named | Aged;",
      "export const bits = 1 & 3;",
    ],
    reported: [
      "export type PersonAlias = Named & Aged;",
      "export function nameOf(person: Named & Aged) { return person.name; }",
      'export type LeaveId = string & { brand: "leave" };',
    ],
  },
  {
    rule: "code(zod-namespace-import)",
    file: "zod-imports.ts",
    passes: [
      'import * as z from "zod";',
      'import { readFile } from "node:fs/promises";',
      'import * as path from "node:path";',
      "export const nameSchema = z.string();",
      "export const tools = [readFile, path];",
    ],
    reported: [
      'import { z as namedZod } from "zod";',
      'import { object } from "zod";',
      'import type { ZodType } from "zod";',
      'import defaultZod from "zod";',
      'import * as zod from "zod";',
    ],
  },
];

afterAll(() => rmSync(sampleFolder, { recursive: true }));

test.each(samples)("$rule 은 어긴 줄만 알리고 나머지 줄은 지나간다", ({ rule, file, passes, reported }) => {
  const reports = reportedLines(join(sampleFolder, file), [...passes, ...reported], "code");
  expect(reports).toEqual(reported.map((source) => ({ code: rule, source })));
});

test("플러그인 파일도 앱의 린트를 통과한다", () => {
  expect(lint(plugin)).toEqual([]);
});
