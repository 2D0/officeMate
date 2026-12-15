import { afterEach, beforeEach, expect, test } from "vitest";

import { api } from "@/api";
import { CHAT } from "@/constants/messages";
import { MOCK_EMPLOYEE, mockSignIn } from "@/mocks/authMock";
import { MOCK_UNKNOWN_ANSWER } from "@/mocks/chatMock";
import { chatAction } from "@/pages/ChatPage";
import { QUESTION_LONGEST } from "@/schemas/chatSchema";
import { useAuthStore } from "@/store/authStore";

function asked(question: string) {
  const formData = new FormData();
  formData.set("question", question);
  return { request: new Request("http://localhost:3000/chat", { method: "POST", body: formData }) };
}

beforeEach(() => {
  mockSignIn(MOCK_EMPLOYEE.email);
});

afterEach(() => {
  useAuthStore.getState().signOut();
});

test("빈 질문과 너무 긴 질문은 서버에 묻지 않고 확인하라는 글을 돌려준다", async () => {
  const before = await api.chat.history();

  expect(await chatAction(asked("   "))).toBe(CHAT.checkQuestion(QUESTION_LONGEST));
  expect(await chatAction(asked("가".repeat(QUESTION_LONGEST + 1)))).toBe(CHAT.checkQuestion(QUESTION_LONGEST));
  expect(await api.chat.history()).toEqual(before);
});

test("질문하면 내 질문과 답이 대화에 차례로 쌓인다", async () => {
  const before = (await api.chat.history()).length;

  expect(await chatAction(asked("연차는 며칠이에요?"))).toBeNull();
  expect(await chatAction(asked("점심 메뉴 알려 줘"))).toBeNull();

  const added = (await api.chat.history()).slice(before);
  expect(added.map((message) => message.role)).toEqual(["user", "assistant", "user", "assistant"]);
  expect(added[1]?.content).toContain("15일");
  expect(added[3]?.content).toBe(MOCK_UNKNOWN_ANSWER);
});

test("다른 사람의 대화는 보이지 않는다", async () => {
  await chatAction(asked("회의실 예약 규칙"));
  mockSignIn("someone-else@officemate.test");

  expect(await api.chat.history()).toEqual([]);
});
