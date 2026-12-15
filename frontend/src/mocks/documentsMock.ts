import type { DocumentsApi } from "@/api/documentsApi";
import { HttpError } from "@/api/http";
import type { RegulationDocument } from "@/schemas/documentsSchema";

interface MockDocument extends RegulationDocument {
  text: string;
}

const DATE_LENGTH = 10;

const SEEDS = [
  {
    id: 1,
    title: "휴가 규정.pdf",
    category: "leave",
    uploadedOn: "2026-12-01",
    text: "연차는 한 해에 15일이다. 반차는 0.5일로 계산한다. 휴가는 같은 부서의 부서장이 승인한다.",
  },
  {
    id: 2,
    title: "회의실 이용 규정.pdf",
    category: "rooms",
    uploadedOn: "2026-12-03",
    text: "회의실은 09시부터 18시까지 쓴다. 한 번에 2시간까지 예약한다. 정원을 넘겨 예약하지 않는다.",
  },
] as const;

export function createDocumentsMock() {
  const documents = new Array<MockDocument>();
  for (const seed of SEEDS) documents.push({ ...seed });
  return {
    async documents() {
      return documents.map(({ id, title, category, uploadedOn }) => ({ id, title, category, uploadedOn }));
    },
    async upload({ category, file }) {
      documents.push({
        id: Math.max(0, ...documents.map((document) => document.id)) + 1,
        title: file.name,
        category,
        uploadedOn: new Date().toISOString().slice(0, DATE_LENGTH),
        text: await file.text(),
      });
    },
    async remove(id) {
      const index = documents.findIndex((document) => document.id === id);
      if (index === -1) throw new HttpError(404);
      documents.splice(index, 1);
    },
    async search(question) {
      const words = question.split(/\s+/).filter((word) => word !== "");
      return documents
        .filter((document) => words.some((word) => document.text.includes(word) || document.title.includes(word)))
        .map((document) => ({ documentTitle: document.title, text: document.text }));
    },
  } satisfies DocumentsApi;
}
