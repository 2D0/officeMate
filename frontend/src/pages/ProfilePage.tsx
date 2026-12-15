import { type ActionFunctionArgs, redirect, useActionData } from "react-router";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { COMMON, MORE, PROFILE } from "@/constants/messages";
import { PATHS } from "@/constants/paths";
import { profileSchema } from "@/schemas/authSchema";
import { useAuthStore } from "@/store/authStore";
import { requireUser } from "@/utils/auth";
import { fieldsOf } from "@/utils/form";

export async function profileLoader() {
  await requireUser();
  return null;
}

export async function profileAction({ request }: Pick<ActionFunctionArgs, "request">) {
  await requireUser();
  const profile = profileSchema.safeParse(await fieldsOf(request));
  if (!profile.success) return PROFILE.checkName;
  try {
    useAuthStore.getState().setUser(await api.auth.updateMe(profile.data));
  } catch {
    return PROFILE.failed;
  }
  return redirect(PATHS.more);
}

export function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const problem = useActionData<typeof profileAction>();
  if (user === undefined) return null;
  return (
    <Screen>
      <ScreenTitle>{MORE.profile}</ScreenTitle>
      <ScreenForm>
        {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
        <TextField label={PROFILE.email} value={user.email} readOnly />
        <TextField label={PROFILE.name} name="name" defaultValue={user.name} autoComplete="name" required />
        <Button type="submit" tone="solid">
          {COMMON.save}
        </Button>
        <LinkButton to={PATHS.more}>{COMMON.back}</LinkButton>
      </ScreenForm>
    </Screen>
  );
}
