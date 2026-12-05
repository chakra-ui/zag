import type { Point } from "@zag-js/utils/geometry"

export interface SafeAreaOptions {
  /** A getter, since the active trigger can change while the overlay stays open */
  getTriggerEl: () => Element | null | undefined
  getContentEl: () => Element | null | undefined
  /** @default 8 */
  padding?: number | undefined
  /** Departs if the pointer lingers in the corridor this long. Off by default */
  travelTimeout?: number | undefined
  /** Whether hovering the trigger opened the overlay. Read at setup, since the starting transition often sets it */
  openedByPointer?: (() => boolean) | undefined
  /** Treats the pointer over these as over the content, such as popups opened from it */
  isTargetInside?: ((target: EventTarget | null) => boolean) | undefined
  onEnter?: VoidFunction | undefined
  onLeave?: VoidFunction | undefined
  defer?: boolean | undefined
}

/**
 * `unengaged`: the pointer hasn't reached the trigger or content, so moving around the page doesn't close.
 * `departed` keeps listening, so coming back cancels the close.
 */
export type SafeAreaPhase = "unengaged" | "inside" | "traversing" | "departed"

export type SafeAreaInput =
  | { type: "MOVE"; point: Point; target: EventTarget | null }
  | { type: "LEAVE" }
  | { type: "TIMEOUT" }
