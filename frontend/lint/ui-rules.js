import { readFileSync } from "node:fs";

const themeBlockStart = /@theme\b[^{]*\{/g;
const themeVariable = /--([a-z][a-z0-9-]*)\s*:/g;
const keywordColors = ["transparent", "current", "inherit"];
const borderStyles = ["solid", "dashed", "dotted", "double", "hidden", "none"];
const textKeywords = ["left", "center", "right", "justify", "start", "end", "wrap", "nowrap", "balance", "pretty", "ellipsis", "clip"];
const backgroundKeywords = ["none", "fixed", "local", "scroll", "cover", "contain", "auto", "center", "top", "bottom", "left", "right", "radial", "conic"];
const backgroundKeywordStarts = ["clip-", "origin-", "blend-", "repeat", "no-repeat", "linear-", "position-", "size-", "top-", "bottom-", "left-", "right-"];
const decorationKeywords = ["solid", "double", "dotted", "dashed", "wavy", "auto", "from-font", "clone", "slice"];
const borderSide = /^(x|y|t|r|b|l|s|e|bs|be)(?:-(.+))?$/;
const roundedCorner = /^(t|r|b|l|tl|tr|br|bl|s|e|ss|se|es|ee|bs|be)(?:-(.+))?$/;
const wholeNumber = /^\d+$/;
const utilityPattern = /^(bg|text|border|divide|ring|outline|fill|stroke|decoration|caret|accent|rounded)(?:-(.+))?$/;
const classCallees = ["cn", "cva"];

function themeBlocks(css) {
  const blocks = [];
  for (const start of css.matchAll(themeBlockStart)) {
    const from = start.index + start[0].length;
    let depth = 1;
    let index = from;
    while (depth > 0 && index < css.length) {
      if (css[index] === "{") depth += 1;
      if (css[index] === "}") depth -= 1;
      index += 1;
    }
    blocks.push(css.slice(from, index - 1));
  }
  return blocks;
}

function themeNamesOf(css) {
  const names = { color: new Set(), radius: new Set(), text: new Set() };
  for (const block of themeBlocks(css)) {
    for (const [, variable] of block.matchAll(themeVariable)) {
      const [namespace, ...rest] = variable.split("-");
      const name = rest.join("-");
      if (names[namespace] && name && !name.includes("--")) names[namespace].add(name);
    }
  }
  return names;
}

const theme = themeNamesOf(readFileSync(new URL("../src/styles/index.css", import.meta.url), "utf8"));

function splitOutsideBrackets(text, separator) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const character of text) {
    if (character === "[" || character === "(") depth += 1;
    if (character === "]" || character === ")") depth -= 1;
    if (character === separator && depth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += character;
    }
  }
  parts.push(current);
  return parts;
}

function isColor(name) {
  return theme.color.has(name) || keywordColors.includes(name);
}

function colorOrUnknown(name) {
  return isColor(name) ? "color" : "unknown";
}

function kindOfBackground(name) {
  if (backgroundKeywords.includes(name) || backgroundKeywordStarts.some((start) => name.startsWith(start))) return "other";
  return colorOrUnknown(name);
}

function kindOfText(name) {
  if (theme.text.has(name) || textKeywords.includes(name)) return "other";
  return colorOrUnknown(name);
}

function kindOfBorder(name) {
  const side = borderSide.exec(name);
  const rest = side ? side[2] : name;
  if (rest === undefined || wholeNumber.test(rest) || borderStyles.includes(rest)) return "other";
  if (["collapse", "separate", "reverse", "x-reverse", "y-reverse"].includes(rest) || rest.startsWith("spacing")) return "other";
  return colorOrUnknown(rest);
}

function kindOfRing(name) {
  const rest = name.startsWith("offset-") ? name.slice("offset-".length) : name;
  if (wholeNumber.test(rest) || ["inset", "solid", "dashed", "dotted", "double"].includes(rest)) return "other";
  return colorOrUnknown(rest);
}

function kindOfRounded(name) {
  const corner = roundedCorner.exec(name);
  const rest = corner ? corner[2] : name;
  if (rest !== undefined && (["none", "full"].includes(rest) || theme.radius.has(rest))) return "other";
  return "unknown";
}

function kindOfPaint(name) {
  if (wholeNumber.test(name) || name === "none") return "other";
  return colorOrUnknown(name);
}

function kindOfDecoration(name) {
  if (wholeNumber.test(name) || decorationKeywords.includes(name)) return "other";
  return colorOrUnknown(name);
}

function kindOfCaret(name) {
  return name === "auto" ? "other" : colorOrUnknown(name);
}

const kindByNamespace = {
  bg: kindOfBackground,
  text: kindOfText,
  border: kindOfBorder,
  divide: kindOfBorder,
  ring: kindOfRing,
  outline: kindOfRing,
  fill: kindOfPaint,
  stroke: kindOfPaint,
  decoration: kindOfDecoration,
  caret: kindOfCaret,
  accent: kindOfCaret,
  rounded: kindOfRounded,
};

function kindOfUtility(namespace, name) {
  if (name === undefined) return namespace === "rounded" ? "unknown" : "other";
  return kindByNamespace[namespace](name);
}

function problemOfUtility(utility) {
  if (utility === "outline-none" || utility === "outline-hidden") return "포커스 선을 지우지 않는다. 전역 :focus-visible 선이 보이게 둔다.";
  if (utility.includes("[") || utility.includes("(")) return "임의 값을 쓰지 않는다. src/styles/index.css의 토큰 이름을 쓴다.";
  const [base, modifier] = splitOutsideBrackets(utility, "/");
  const match = utilityPattern.exec(base);
  if (!match) return undefined;
  const kind = kindOfUtility(match[1], match[2]);
  if (kind === "unknown") return "토큰에 없는 색·둥글기·글자 크기 이름이다. src/styles/index.css의 @theme에 있는 이름을 쓴다.";
  if (kind === "color" && modifier !== undefined) return "색에 투명도를 붙이지 않는다. 옅은 색은 -soft 토큰을 쓴다.";
  return undefined;
}

function problemOfClass(className) {
  const parts = splitOutsideBrackets(className, ":");
  if (parts.slice(0, -1).includes("dark")) return "dark: class를 쓰지 않는다. 어두운 화면은 토큰 값만 바뀐다.";
  return problemOfUtility(parts.at(-1).replace(/^!|!$/g, "").replace(/^-/, ""));
}

function checkClassText(text, report) {
  for (const className of text.split(/\s+/).filter(Boolean)) {
    const problem = problemOfClass(className);
    if (problem) report(`${problem} (${className})`);
  }
}

function isClassCall(node) {
  return node.type === "CallExpression" && node.callee.type === "Identifier" && classCallees.includes(node.callee.name);
}

function visitStrings(node, visit) {
  if (!node || typeof node !== "object" || isClassCall(node)) return;
  if (node.type === "Literal" && typeof node.value === "string") visit(node, node.value);
  if (node.type === "TemplateElement") visit(node, node.value.cooked ?? "");
  if (node.type === "Property") {
    visitStrings(node.value, visit);
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key === "parent") continue;
    if (Array.isArray(child)) for (const item of child) visitStrings(item, visit);
    else visitStrings(child, visit);
  }
}

function checkStringsUnder(context, node) {
  visitStrings(node, (literal, text) => checkClassText(text, (message) => context.report({ node: literal, message })));
}

export default {
  meta: { name: "ui" },
  rules: {
    "token-classes": {
      create: (context) => ({
        JSXAttribute(attribute) {
          if (attribute.name.name === "style") context.report({ node: attribute, message: "인라인 style을 쓰지 않는다. 토큰 class를 쓴다." });
          if (attribute.name.name === "className") checkStringsUnder(context, attribute.value);
        },
        CallExpression(call) {
          if (isClassCall(call)) for (const argument of call.arguments) checkStringsUnder(context, argument);
        },
      }),
    },
  },
};
