import { type ActionFunctionArgs, useActionData, useLoaderData, useNavigation } from "react-router";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Bubble, BubbleList } from "@/components/ui/Bubble";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextField } from "@/components/ui/TextField";
import { CHAT, TAB } from "@/constants/messages";
import { QUESTION_LONGEST, questionSchema } from "@/schemas/chatSchema";
import { requireUser } from "@/utils/auth";
import { fieldsOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

export async function chatLoader() {
  await requireUser();
  return { messages: await api.chat.history() };
}

export async function chatAction({ request }: Pick<ActionFunctionArgs, "request">) {
  await requireUser();
  const form = questionSchema.safeParse(await fieldsOf(request));
  if (!form.success) return CHAT.checkQuestion(QUESTION_LONGEST);
  return (await problemOf(api.chat.ask(form.data.question), { fallback: CHAT.failed })) ?? null;
}

export function ChatPage() {
  const { messages } = useLoaderData<typeof chatLoader>();
  const problem = useActionData<typeof chatAction>();
  const isSubmitting = useNavigation().state === "submitting";
  return (
    <Screen>
      <ScreenTitle>{TAB.chat}</ScreenTitle>
      {messages.length === 0 ? (
        <EmptyState title={CHAT.empty} note={CHAT.emptyNote} />
      ) : (
        <BubbleList>
          {messages.map((message) => (
            <Bubble key={message.id} side={message.role === "user" ? "mine" : "theirs"}>
              {message.content}
            </Bubble>
          ))}
        </BubbleList>
      )}
      <ScreenForm key={messages.length}>
        {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
        <TextField label={CHAT.question} name="question" maxLength={QUESTION_LONGEST} autoComplete="off" required />
        <Button type="submit" tone="solid" disabled={isSubmitting}>
          {CHAT.send}
        </Button>
      </ScreenForm>
    </Screen>
  );
}
