/**
 * Whether a wheel event scrolls the picker, which only scrolls down its list.
 * Off macOS, Chromium sends a Shift+wheel's sideways scroll as `deltaY`.
 */
export function isVerticalWheel(event: Pick<WheelEvent, "deltaX" | "deltaY" | "shiftKey">) {
  if (event.shiftKey && !event.deltaX) return false
  return event.deltaY !== 0
}
