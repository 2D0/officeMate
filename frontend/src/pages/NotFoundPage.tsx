import { Screen } from "@/components/layout/Screen";
import { LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { NOT_FOUND } from "@/constants/messages";

export function NotFoundPage() {
  return (
    <Screen>
      <EmptyState title={NOT_FOUND.title} note={NOT_FOUND.note}>
        <LinkButton to="/" tone="tinted">
          {NOT_FOUND.toFirstScreen}
        </LinkButton>
      </EmptyState>
    </Screen>
  );
}
