import { mod, snapValueToStep } from "../number"
import type { Point, Rect } from "./types"

export function getPointAngle(rect: Rect, point: Point, reference = rect.center) {
  const x = point.x - reference.x
  const y = point.y - reference.y
  const deg = Math.atan2(x, y) * (180 / Math.PI) + 180
  return 360 - deg
}

/** The same angle counted the other way around */
export function mirrorAngle(angle: number) {
  return (360 - angle) % 360
}

/** The closest angle on the step, from 0 up to 360, which is the same position as 0 */
export function snapAngleToStep(angle: number, step: number) {
  return snapValueToStep(mod(angle, 360), 0, 360, step) % 360
}

/** The highest angle on the step below 360, which is the same position as 0 */
export function getLastAngle(step: number) {
  const angle = snapValueToStep(360, 0, 360, step)
  return angle === 360 ? snapValueToStep(360 - step, 0, 360, step) : angle
}

export interface MoveAngleOptions {
  value: number
  /** How far to move, negative to go back */
  delta: number
  step: number
}

/** Moves the angle by a key press. Going past the top lands on 0, and going back past it on the last angle */
export function moveAngle({ value, delta, step }: MoveAngleOptions) {
  const next = value + delta
  if (next >= 360) return 0
  if (next < 0) return getLastAngle(step)
  return snapAngleToStep(next, step)
}
