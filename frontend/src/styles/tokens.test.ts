import { readFileSync } from "node:fs";

import { AtRule, parse, Rule, type Declaration } from "postcss";
import { describe, expect, test } from "vitest";

import { THEME_NAMES } from "@/styles/themeNames";

const css = parse(readFileSync(new URL("index.css", import.meta.url), "utf8"));

const HUES = ["brand", "wait", "ok", "danger"] as const;
const HUE_USES = ["", "-soft", "-ink"] as const;
const GRAYS = ["canvas", "surface", "fill", "line", "ink", "ink-soft", "on-solid"] as const;
const GRAY_HUE = 70;
const LEAST_TEXT_CONTRAST = 4.5;
const SCHEMES = ["light", "dark"] as const;

function isTopLevelRoot(rule: Rule) {
  return rule.selector === ":root" && rule.parent?.type === "root";
}

function isDarkRoot(rule: Rule) {
  const parent = rule.parent;
  return rule.selector === ":root" && parent?.type === "atrule" && parent instanceof AtRule && parent.params.includes("prefers-color-scheme: dark");
}

function isThemeBlock(node: AtRule) {
  return node.name === "theme";
}

function isTokenPlace(declaration: Declaration) {
  const parent = declaration.parent;
  if (parent instanceof Rule) return isTopLevelRoot(parent) || isDarkRoot(parent);
  return parent instanceof AtRule && isThemeBlock(parent);
}

function variablesOf(isPlace: (rule: Rule) => boolean) {
  const variables = new Map<string, string>();
  css.walkRules((rule) => {
    if (!isPlace(rule)) return;
    rule.walkDecls(/^--/, (declaration) => {
      variables.set(declaration.prop.slice(2), declaration.value);
    });
  });
  return variables;
}

const schemeVariables = { light: variablesOf(isTopLevelRoot), dark: variablesOf(isDarkRoot) };

function oklchOf(scheme: (typeof SCHEMES)[number], name: string) {
  const value = schemeVariables[scheme].get(name) ?? "";
  const match = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value);
  if (!match) throw new Error(`${scheme} ${name} 의 값이 oklch(L C h)가 아니다: ${value}`);
  return { lightness: Number(match[1]), chroma: Number(match[2]), hue: Number(match[3]) };
}

function clamp(channel: number) {
  return Math.min(1, Math.max(0, channel));
}

function luminanceOf(scheme: (typeof SCHEMES)[number], name: string) {
  const { lightness, chroma, hue } = oklchOf(scheme, name);
  const radians = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(radians);
  const b = chroma * Math.sin(radians);
  const long = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const medium = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const short = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const red = clamp(4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short);
  const green = clamp(-1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short);
  const blue = clamp(-0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastOf(scheme: (typeof SCHEMES)[number], text: string, background: string) {
  const [lighter, darker] = [luminanceOf(scheme, text), luminanceOf(scheme, background)].toSorted((left, right) => right - left);
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
}

const TEXT_PAIRS = [
  ...HUES.flatMap((hue) => ["surface", "canvas", `${hue}-soft`].map((background) => ({ text: `${hue}-ink`, background }))),
  ...HUES.map((hue) => ({ text: "on-solid", background: hue })),
  ...["canvas", "surface", "fill"].map((background) => ({ text: "ink", background })),
  { text: "ink-soft", background: "fill" },
];

function themeNamesInCss() {
  const names = new Map<string, Set<string>>();
  css.walkAtRules("theme", (theme) => {
    theme.walkDecls(/^--/, (declaration) => {
      const [namespace = "", ...rest] = declaration.prop.slice(2).split("-");
      const name = rest.join("-");
      if (!name || name.includes("*") || name.includes("--")) return;
      names.set(namespace, (names.get(namespace) ?? new Set()).add(name));
    });
  });
  return names;
}

const COLOR_VALUE = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|\b(?:white|black)\b/i;
const NUMBER_WITH_UNIT = /\d(?:px|rem|em|%)/;

function problemOf(declaration: Declaration) {
  const { prop, value } = declaration;
  if (COLOR_VALUE.test(value)) return "색 값";
  if (/radius/.test(prop) && NUMBER_WITH_UNIT.test(value)) return "숫자 둥글기";
  if ((prop === "font-size" || prop === "font") && NUMBER_WITH_UNIT.test(value)) return "숫자 글자 크기";
  if (/^outline(?:-style)?$/.test(prop) && /^(?:none|0)$/.test(value.trim())) return "포커스 선 지우기";
  return undefined;
}

describe("한 팔레트", () => {
  test.each(SCHEMES.flatMap((scheme) => HUE_USES.map((use) => ({ scheme, use }))))(
    "$scheme 화면의 기능 색 넷은 쓰임 '$use' 마다 L과 C가 같다",
    ({ scheme, use }) => {
      const shapes = new Set(HUES.map((hue) => oklchOf(scheme, `${hue}${use}`)).map(({ lightness, chroma }) => `${lightness} ${chroma}`));
      expect([...shapes]).toHaveLength(1);
    },
  );

  test.each(SCHEMES)("%s 화면의 회색은 채도가 있으면 모두 h 70쪽이다", (scheme) => {
    const hues = GRAYS.map((gray) => oklchOf(scheme, gray))
      .filter(({ chroma }) => chroma > 0)
      .map(({ hue }) => hue);
    expect(new Set(hues)).toEqual(new Set([GRAY_HUE]));
  });

  test.each(SCHEMES.flatMap((scheme) => TEXT_PAIRS.map((pair) => ({ scheme, ...pair }))))(
    "$scheme 화면에서 $text 글자는 $background 바탕과 4.5:1 이상으로 대비된다",
    ({ scheme, text, background }) => {
      expect(contrastOf(scheme, text, background)).toBeGreaterThanOrEqual(LEAST_TEXT_CONTRAST);
    },
  );
});

test("themeNames.ts 의 이름은 index.css @theme 의 이름과 같다", () => {
  const inCss = themeNamesInCss();
  for (const [namespace, names] of Object.entries(THEME_NAMES)) expect([...names].toSorted(), namespace).toEqual([...(inCss.get(namespace) ?? [])].toSorted());
});

test("토큰 자리 밖의 CSS에는 색 값, 숫자 둥글기, 숫자 글자 크기, outline: none 이 없다", () => {
  const problems = new Array<string>();
  css.walkDecls((declaration) => {
    const problem = isTokenPlace(declaration) ? undefined : problemOf(declaration);
    if (problem) problems.push(`${declaration.source?.start?.line}행 ${problem}: ${declaration.toString()}`);
  });
  expect(problems).toEqual([]);
});
