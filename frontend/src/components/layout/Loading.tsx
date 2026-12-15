import { Screen, ScreenNote } from "@/components/layout/Screen";
import { SCREEN } from "@/constants/messages";

export function Loading() {
  return (
    <Screen>
      <ScreenNote>{SCREEN.loading}</ScreenNote>
    </Screen>
  );
}
