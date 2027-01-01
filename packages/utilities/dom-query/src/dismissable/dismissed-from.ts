"use client"

import type { DismissDetails } from "./dismiss-reason"

/** Whether an outside press or focus is dismissing it */
export function isDismissedFromOutside(details: DismissDetails) {
  return details.reason === "interact-outside" || details.reason === "focus-outside"
}

/** Lets Escape, Android's Back and a swipe dismiss it, but not an outside press or focus */
export function isDismissedFromInside(details: DismissDetails) {
  return !isDismissedFromOutside(details)
}
