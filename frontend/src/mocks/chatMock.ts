import type { ChatApi } from "@/api/chatApi";
import { mockEmailOfToken } from "@/mocks/authMock";
import type { ChatMessage } from "@/schemas/chatSchema";

interface MockChatMessage extends ChatMessage {
  ownerEmail: string;
}

export const MOCK_UNKNOWN_ANSWER = "규정에서 근거를 찾지 못했어요. (더미 답)";

const MOCK_ANSWERS = [
  { keyword: "연차", answer: "연차는 한 해에 15일이고 반차는 0.5일로 계산해요. (더미 답)" },
  { keyword: "회의실", answer: "회의실은 09시부터 18시 사이에 한 번에 2시간까지 예약할 수 있어요. (더미 답)" },
];

export function createChatMock() {
  const messages = new Array<MockChatMessage>();
  return {
    async history() {
      const email = mockEmailOfToken();
      return messages.filter((message) => message.ownerEmail === email).map(({ id, role, content }) => ({ id, role, content }));
    },
    async ask(question) {
      const ownerEmail = mockEmailOfToken();
      const answer = MOCK_ANSWERS.find((one) => question.includes(one.keyword))?.answer ?? MOCK_UNKNOWN_ANSWER;
      messages.push({ id: messages.length + 1, role: "user", content: question, ownerEmail });
      messages.push({ id: messages.length + 1, role: "assistant", content: answer, ownerEmail });
    },
  } satisfies ChatApi;
}
