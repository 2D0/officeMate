import { act } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, expect, test, vi } from "vitest";

import { Confirm } from "@/components/ui/Confirm";

const sent = vi.fn<(fields: Record<string, FormDataEntryValue>) => void>();

async function mounted() {
  const container = document.body.appendChild(document.createElement("div"));
  const router = createMemoryRouter([
    {
      path: "/",
      action: async ({ request }) => {
        sent(Object.fromEntries(await request.formData()));
        return null;
      },
      element: <Confirm trigger="삭제" title="개발팀 부서를 지울까요?" confirm="지우기" close="닫기" values={{ intent: "remove", id: 3 }} />,
    },
  ]);
  const root = createRoot(container);
  await act(async () => root.render(<RouterProvider router={router} />));
  return { root, container };
}

function buttonOf(text: string) {
  return [...document.querySelectorAll("button")].find((button) => button.textContent === text);
}

afterEach(() => {
  sent.mockClear();
  document.body.replaceChildren();
});

test("여는 버튼만 보이다가 누르면 되묻는 글과 숨은 값이 든 폼을 연다", async () => {
  const { root } = await mounted();

  expect(document.body.textContent).toBe("삭제");
  await act(async () => buttonOf("삭제")?.click());

  expect(document.body.textContent).toContain("개발팀 부서를 지울까요?");
  expect([...document.querySelectorAll<HTMLInputElement>('input[type="hidden"]')].map((input) => `${input.name}=${input.value}`)).toEqual([
    "intent=remove",
    "id=3",
  ]);
  await act(async () => root.unmount());
});

test("확인을 누르면 숨은 값을 보내고 창을 닫는다", async () => {
  const { root } = await mounted();
  await act(async () => buttonOf("삭제")?.click());

  await act(async () => buttonOf("지우기")?.click());

  await vi.waitFor(() => expect(sent).toHaveBeenCalledWith({ intent: "remove", id: "3" }));
  await vi.waitFor(() => expect(buttonOf("지우기")).toBeUndefined());
  await act(async () => root.unmount());
});

test("닫기를 누르면 아무것도 보내지 않는다", async () => {
  const { root } = await mounted();
  await act(async () => buttonOf("삭제")?.click());

  await act(async () => buttonOf("닫기")?.click());

  expect(sent).not.toHaveBeenCalled();
  await act(async () => root.unmount());
});
