import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { classesOfTag } from "@/utils/classesOf";

test("라벨은 입력 칸 위에 있고 그 칸을 가리킨다", () => {
  const html = renderToStaticMarkup(<TextField label="이메일" name="email" />);
  const inputId = /<input[^>]*id="([^"]*)"/.exec(html)?.[1];
  expect(inputId).toBeTruthy();
  expect(html).toMatch(new RegExp(`<label[^>]*for="${inputId}"`));
  expect(html.indexOf("<label")).toBeLessThan(html.indexOf("<input"));
});

test("입력 칸은 버튼과 높이와 둥글기 토큰이 같다", () => {
  const inputClasses = classesOfTag(renderToStaticMarkup(<TextField label="이메일" />), "input");
  const buttonClasses = classesOfTag(renderToStaticMarkup(<Button>저장</Button>), "button");
  for (const shared of ["h-control", "rounded-control"]) {
    expect(inputClasses).toContain(shared);
    expect(buttonClasses).toContain(shared);
  }
});

test("받은 속성은 입력 칸에 그대로 간다", () => {
  const html = renderToStaticMarkup(<TextField label="비밀번호" name="password" type="password" autoComplete="current-password" required />);
  expect(html).toMatch(/<input[^>]*name="password"/);
  expect(html).toMatch(/<input[^>]*type="password"/);
  expect(html).toMatch(/<input[^>]*autoComplete="current-password"|<input[^>]*autocomplete="current-password"/);
  expect(html).toMatch(/<input[^>]*required=""/);
});
