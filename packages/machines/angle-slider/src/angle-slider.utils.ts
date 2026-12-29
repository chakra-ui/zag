import { createRect, getPointAngle } from "@zag-js/utils/geometry"
import type { Point } from "@zag-js/types"
import { mod, snapValueToStep } from "@zag-js/utils/number"

export const MIN_VALUE = 0
export const MAX_VALUE = 359

function mirrorAngle(angle: number) {
  return (360 - angle) % 360
}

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

export function constrainAngle(degree: number, step: number) {
  // 360 is the same position as 0
  return snapValueToStep(mod(degree, 360), 0, 360, step) % 360
}

export function snapAngleToStep(value: number, step: number) {
  return snapValueToStep(value, MIN_VALUE, MAX_VALUE, step)
}
