import { getEventTarget } from "../event"
import type { InteractOutsideDetails } from "../interact-outside"

export type DismissReason =
  | "escape-key"
  | "close-watcher"
  | "interact-outside"
  | "focus-outside"
  | "swipe"
  | "parent-close"

export interface DismissDetails {
  /** What is dismissing it */
  reason: DismissReason
  /** The native event: the key press, the close watcher's `cancel`, the outside press or focus change. Absent for a parent closing or a swipe */
  event?: Event | undefined
  /** The element pressed or focused outside, or the focused element for Escape */
  target: EventTarget | null
  /** Whether the outside target takes focus itself */
  focusable: boolean
  /** Whether the outside press opens a context menu */
  contextmenu: boolean
}

/** A layer's own dismissal: everything but a swipe, which the caller detects itself */
export interface LayerDismissDetails extends DismissDetails {
  reason: Exclude<DismissReason, "swipe">
}

/**
 * Whether the user can dismiss it. A function is asked on each attempt; return `false` to keep it open. `false` still
 * lets a parent closing take it along.
 */
export type Dismissable = boolean | ((details: DismissDetails) => boolean)

export interface DismissableOptions {
  /**
   * Whether the user can dismiss it with Escape, Android's Back, an outside press or focus, or a swipe. A function is asked on each
   * attempt with its `reason` and `target`; return `false` to keep it open, like when there are unsaved changes.
   * @default true
   */
  dismissable?: Dismissable | undefined
}

export function isDismissable(dismissable: Dismissable | undefined, details: DismissDetails) {
  if (typeof dismissable === "function") return dismissable(details)
  if (details.reason === "parent-close") return true
  return dismissable ?? true
}

export function getDismissDetails(reason: LayerDismissDetails["reason"], event?: Event): LayerDismissDetails {
  return {
    reason,
    event,
    target: event ? getEventTarget(event) : null,
    focusable: false,
    contextmenu: false,
  }
}

export function getOutsideDismissDetails(details: InteractOutsideDetails): LayerDismissDetails {
  return {
    reason: details.type === "focus" ? "focus-outside" : "interact-outside",
    event: details.event,
    target: details.target,
    focusable: details.focusable,
    contextmenu: details.contextmenu,
  }
}

/** Whether an outside press or focus is dismissing it */
export function isDismissedFromOutside(details: DismissDetails) {
  return details.reason === "interact-outside" || details.reason === "focus-outside"
}

/** Lets Escape, Android's Back and a swipe dismiss it, but not an outside press or focus */
export function isDismissedFromInside(details: DismissDetails) {
  return !isDismissedFromOutside(details)
}
