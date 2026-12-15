import { type ActionFunctionArgs, redirect, useActionData, useNavigation } from "react-router";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { SIGNUP } from "@/constants/messages";
import { JOINED_PATH, PATHS } from "@/constants/paths";
import { PASSWORD_LEAST_LENGTH, newAccountSchema } from "@/schemas/authSchema";
import { fieldsOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

export async function signupAction({ request }: Pick<ActionFunctionArgs, "request">) {
  const account = newAccountSchema.safeParse(await fieldsOf(request));
  if (!account.success) return SIGNUP.checkInput;
  const problem = await problemOf(api.auth.signUp(account.data), { fallback: SIGNUP.failed, byStatus: { 409: SIGNUP.taken } });
  return problem ?? redirect(JOINED_PATH);
}

export function SignupPage() {
  const problem = useActionData<typeof signupAction>();
  const isSubmitting = useNavigation().state === "submitting";
  return (
    <Screen>
      <ScreenTitle>{SIGNUP.title}</ScreenTitle>
      <ScreenForm>
        {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
        <TextField label={SIGNUP.name} name="name" autoComplete="name" required />
        <TextField label={SIGNUP.email} name="email" type="email" autoComplete="email" required />
        <TextField
          label={SIGNUP.password(PASSWORD_LEAST_LENGTH)}
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_LEAST_LENGTH}
        />
        <Button type="submit" tone="solid" disabled={isSubmitting}>
          {SIGNUP.submit}
        </Button>
        <LinkButton to={PATHS.login}>{SIGNUP.toLogin}</LinkButton>
      </ScreenForm>
    </Screen>
  );
}
