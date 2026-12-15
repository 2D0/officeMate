import { isRouteErrorResponse, useRevalidator, useRouteError } from "react-router";

import { Screen } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { SCREEN } from "@/constants/messages";
import { NotFoundPage } from "@/pages/NotFoundPage";

export function LoadError() {
  const error = useRouteError();
  const { revalidate } = useRevalidator();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;
  return (
    <Screen>
      <Alert tone="danger">
        <p>{SCREEN.loadFailed}</p>
        <Button type="button" onClick={() => revalidate()}>
          {SCREEN.retry}
        </Button>
      </Alert>
    </Screen>
  );
}
