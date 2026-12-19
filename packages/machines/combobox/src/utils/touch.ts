import { getNativeEvent, isVirtualClick } from "@zag-js/dom-query"
import type { JSX } from "@zag-js/types"

/** A finger press. A screen reader's activation is a virtual click, not a touch press */
export function isTouchPress(event: JSX.MouseEvent<HTMLElement>): boolean {
  const nativeEvent = getNativeEvent(event) as PointerEvent
  return nativeEvent.pointerType === "touch" && !isVirtualClick(nativeEvent)
}

/** The press asked to leave focus where it is, directly or through a controlled open or close */
export function skipsFocus(event: Record<string, any>): boolean {
  return !!(event.skipFocus ?? event.previousEvent?.skipFocus)
}
