import { type ActionFunctionArgs, type LoaderFunctionArgs, useActionData, useLoaderData } from "react-router";
import * as z from "zod";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { Confirm } from "@/components/ui/Confirm";
import { EmptyState } from "@/components/ui/EmptyState";
import { HiddenFields } from "@/components/ui/HiddenFields";
import { List, ListItem } from "@/components/ui/List";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { COMMON, DOCUMENTS, MORE } from "@/constants/messages";
import { PATHS } from "@/constants/paths";
import { DOCUMENT_CATEGORIES, documentSearchSchema, uploadSchema } from "@/schemas/documentsSchema";
import { requireAdmin } from "@/utils/auth";
import { fieldsOf, searchOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

export async function documentsLoader({ request }: Pick<LoaderFunctionArgs, "request">) {
  await requireAdmin();
  const question = documentSearchSchema.parse(searchOf(request)).q;
  const documents = await api.documents.documents();
  return { documents, question, passages: question === "" ? undefined : await api.documents.search(question) };
}

const documentsActionSchema = z.discriminatedUnion("intent", [
  uploadSchema.extend({ intent: z.literal("upload") }),
  z.object({ intent: z.literal("remove"), id: z.coerce.number() }),
]);

export async function documentsAction({ request }: Pick<ActionFunctionArgs, "request">) {
  await requireAdmin();
  const form = documentsActionSchema.safeParse(await fieldsOf(request));
  if (!form.success) return DOCUMENTS.checkUpload;
  if (form.data.intent === "remove") return (await problemOf(api.documents.remove(form.data.id), { fallback: DOCUMENTS.failed })) ?? null;
  const uploading = api.documents.upload({ category: form.data.category, file: form.data.file });
  return (await problemOf(uploading, { fallback: DOCUMENTS.failed })) ?? null;
}

const CATEGORY_ITEMS = DOCUMENT_CATEGORIES.map((category) => ({ value: category, label: DOCUMENTS.categories[category] }));

export function DocumentsPage() {
  const { documents, question, passages } = useLoaderData<typeof documentsLoader>();
  const problem = useActionData<typeof documentsAction>();
  return (
    <Screen>
      <ScreenTitle>{MORE.documents}</ScreenTitle>
      {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
      <ScreenForm key={documents.length} encType="multipart/form-data">
        <HiddenFields values={{ intent: "upload" }} />
        <TextField label={DOCUMENTS.file} name="file" type="file" required />
        <Select label={DOCUMENTS.category} name="category" items={CATEGORY_ITEMS} defaultValue={DOCUMENT_CATEGORIES[0]} />
        <Button type="submit" tone="tinted">
          {DOCUMENTS.upload}
        </Button>
      </ScreenForm>
      {documents.length === 0 ? (
        <EmptyState title={DOCUMENTS.none} />
      ) : (
        <List>
          {documents.map((document) => (
            <ListItem key={document.id} title={document.title} note={DOCUMENTS.note(DOCUMENTS.categories[document.category], document.uploadedOn)}>
              <Confirm
                trigger={COMMON.remove}
                title={DOCUMENTS.removeTitle(document.title)}
                confirm={COMMON.remove}
                close={COMMON.close}
                values={{ intent: "remove", id: document.id }}
              />
            </ListItem>
          ))}
        </List>
      )}
      <ScreenForm method="get">
        <TextField label={DOCUMENTS.question} name="q" defaultValue={question} required />
        <Button type="submit">{COMMON.search}</Button>
      </ScreenForm>
      {passages?.length === 0 && <EmptyState title={DOCUMENTS.noPassages} />}
      {passages !== undefined && passages.length > 0 && (
        <List>
          {passages.map((passage) => (
            <ListItem key={passage.documentTitle} title={passage.documentTitle} note={passage.text} />
          ))}
        </List>
      )}
      <LinkButton to={PATHS.more}>{COMMON.back}</LinkButton>
    </Screen>
  );
}
