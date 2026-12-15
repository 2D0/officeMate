import { expect, test } from "vitest";

import { HttpError } from "@/api/http";
import { createDocumentsMock } from "@/mocks/documentsMock";

test("문서를 올리면 파일 이름과 분류로 목록에 더한다", async () => {
  const documents = createDocumentsMock();

  await documents.upload({ category: "hr", file: new File(["경조 휴가는 5일이다."], "경조 규정.txt") });

  expect((await documents.documents()).at(-1)).toMatchObject({ title: "경조 규정.txt", category: "hr" });
  expect((await documents.search("경조")).map((passage) => passage.documentTitle)).toEqual(["경조 규정.txt"]);
});

test("문서를 지우면 목록과 검색에서 빠지고 없는 문서는 404다", async () => {
  const documents = createDocumentsMock();
  const [first] = await documents.documents();

  await documents.remove(first?.id ?? 0);

  expect((await documents.documents()).map((document) => document.id)).not.toContain(first?.id);
  expect(await documents.search("연차")).toEqual([]);
  await expect(documents.remove(first?.id ?? 0)).rejects.toEqual(new HttpError(404));
});

test("질문의 낱말이 들어 있는 문서의 문단만 돌려준다", async () => {
  const documents = createDocumentsMock();

  expect((await documents.search("회의실 정원")).map((passage) => passage.documentTitle)).toEqual(["회의실 이용 규정.pdf"]);
  expect(await documents.search("점심")).toEqual([]);
});
