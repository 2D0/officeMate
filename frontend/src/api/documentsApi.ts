import * as z from "zod";

import { requestJson, requestNothing } from "@/api/http";
import { type Upload, documentSchema, passageSchema } from "@/schemas/documentsSchema";

export const documentsApi = {
  documents: () => requestJson("/api/documents", z.array(documentSchema)),
  upload({ category, file }: Upload) {
    const body = new FormData();
    body.set("category", category);
    body.set("file", file);
    return requestNothing("/api/documents", { method: "POST", body });
  },
  remove: (id: number) => requestNothing(`/api/documents/${id}`, { method: "DELETE" }),
  search: (question: string) => requestJson("/api/documents/search", z.array(passageSchema), { query: { q: question } }),
};

export type DocumentsApi = typeof documentsApi;
