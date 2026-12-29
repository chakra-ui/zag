import { createRect, getPointAngle, mirrorAngle } from "@zag-js/utils/geometry"
import type { Point } from "@zag-js/types"

export const MIN_VALUE = 0
export const MAX_VALUE = 359

/** The angle under the point, counted counterclockwise in RTL */
export function getAngle(controlEl: HTMLElement, point: Point, dir?: "ltr" | "rtl") {
  const rect = createRect(controlEl.getBoundingClientRect())
  const angle = getPointAngle(rect, point)
  return dir === "rtl" ? mirrorAngle(angle) : angle
}

export function getDisplayAngle(value: number, dir?: "ltr" | "rtl") {
  return dir === "rtl" ? mirrorAngle(value) : value
}

export function clampAngle(degree: number) {
  return Math.min(Math.max(degree, MIN_VALUE), MAX_VALUE)
}
