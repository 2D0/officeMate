import { redirect } from "react-router";

import { Screen, ScreenForm, ScreenNote, ScreenTitle } from "@/components/layout/Screen";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { MORE, ROLE, SESSION, TAB } from "@/constants/messages";
import { PATHS } from "@/constants/paths";
import { useAuthStore } from "@/store/authStore";
import { isAdmin, requireUser } from "@/utils/auth";

export async function moreLoader() {
  await requireUser();
  return null;
}

export function moreAction() {
  useAuthStore.getState().signOut();
  return redirect(PATHS.login);
}

export function MorePage() {
  const user = useAuthStore((state) => state.user);
  if (user === undefined) return null;
  const canManage = isAdmin(user);
  return (
    <Screen>
      <ScreenTitle>{TAB.more}</ScreenTitle>
      <Badge tone={canManage ? "brand" : "plain"}>{canManage ? ROLE.ROLE_ADMIN : ROLE.ROLE_USER}</Badge>
      <ScreenNote>{SESSION.signedInAs(user.name)}</ScreenNote>
      <LinkButton to={PATHS.profile}>{MORE.profile}</LinkButton>
      {canManage && <LinkButton to={PATHS.documents}>{MORE.documents}</LinkButton>}
      <ScreenForm>
        <Button type="submit">{SESSION.logout}</Button>
      </ScreenForm>
    </Screen>
  );
}
