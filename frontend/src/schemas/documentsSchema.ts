import * as z from "zod";

export const DOCUMENT_CATEGORIES = ["hr", "leave", "rooms", "etc"] as const;

export const documentCategorySchema = z.enum(DOCUMENT_CATEGORIES);

export const documentSchema = z.object({ id: z.number(), title: z.string().min(1), category: documentCategorySchema, uploadedOn: z.iso.date() });

export type RegulationDocument = z.infer<typeof documentSchema>;

export const passageSchema = z.object({ documentTitle: z.string(), text: z.string() });

export type Passage = z.infer<typeof passageSchema>;

export const uploadSchema = z.object({ category: documentCategorySchema, file: z.instanceof(File).refine((file) => file.size > 0) });

export type Upload = z.infer<typeof uploadSchema>;

export const documentSearchSchema = z.object({ q: z.string().trim().default("") });
