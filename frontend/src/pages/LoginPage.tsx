import { type ActionFunctionArgs, redirect, useActionData, useNavigation, useSearchParams } from "react-router";

import { api, isMock } from "@/api";
import { HttpError } from "@/api/http";
import { Screen, ScreenForm, ScreenNote, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { APP_NAME, LOGIN, MOCK } from "@/constants/messages";
import { PATHS, loginSearchSchema } from "@/constants/paths";
import { MOCK_ACCOUNTS } from "@/mocks/authMock";
import { credentialsSchema } from "@/schemas/authSchema";
import { useAuthStore } from "@/store/authStore";
import { fieldsOf } from "@/utils/form";

export async function loginAction({ request }: Pick<ActionFunctionArgs, "request">) {
  const credentials = credentialsSchema.safeParse(await fieldsOf(request));
  if (!credentials.success) return LOGIN.checkInput;
  try {
    const { accessToken, email, name, roles } = await api.auth.signIn(credentials.data);
    useAuthStore.getState().signIn(accessToken, { email, name, roles });
  } catch (error) {
    return error instanceof HttpError && error.status === 401 ? LOGIN.wrongAccount : LOGIN.failed;
  }
  return redirect("/");
}

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const { hasJoined } = loginSearchSchema.parse(Object.fromEntries(searchParams));
  const problem = useActionData<typeof loginAction>();
  const isSubmitting = useNavigation().state === "submitting";
  return (
    <Screen>
      <ScreenTitle>{APP_NAME}</ScreenTitle>
      {hasJoined ? <Alert tone="ok">{LOGIN.joined}</Alert> : <ScreenNote>{LOGIN.note}</ScreenNote>}
      <ScreenForm>
        {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
        <TextField label={LOGIN.email} name="email" type="email" autoComplete="email" required />
        <TextField label={LOGIN.password} name="password" type="password" autoComplete="current-password" required />
        <Button type="submit" tone="solid" disabled={isSubmitting}>
          {LOGIN.submit}
        </Button>
        <LinkButton to={PATHS.signup}>{LOGIN.toSignup}</LinkButton>
      </ScreenForm>
      {isMock && (
        <Alert>
          <p>{MOCK.note}</p>
          {MOCK_ACCOUNTS.map((account) => (
            <ScreenNote key={account.email}>{MOCK.account(account.name, account.email, account.password)}</ScreenNote>
          ))}
        </Alert>
      )}
    </Screen>
  );
}
