import { isIos } from "../platform"
import type { InteractionType } from "./types"

/**
 * The interaction behind a trigger click. Pass the `pointerType` recorded on the trigger's
 * `pointerdown`, since some browsers' clicks don't carry one.
 */
export function getClickInteraction(
  event: { detail: number },
  pointerType: string | null | undefined,
): InteractionType {
  // Enter or Space fire a click with no pointer
  if (event.detail === 0) return "keyboard"
  if (pointerType) return pointerType as InteractionType
  // An iOS tap can land outside the target's bounds and skip `pointerdown`
  return isIos() ? "touch" : "mouse"
}
