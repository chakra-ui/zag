import type { Params } from "@zag-js/core"
import {
  clampPercent,
  clampValue,
  getPercentValue,
  getValuePercent,
  getValueRanges,
  setValueAtIndex,
  snapValueToStep,
  type NumberScale,
} from "@zag-js/utils/number"
import type { Size } from "@zag-js/types"
import type { SliderOrigin, SliderSchema, ThumbCollisionBehavior } from "./slider.types"

type Ctx = Params<SliderSchema>

interface ThumbCollisionContext {
  behavior: ThumbCollisionBehavior
  index: number
  value: number
  values: number[]
  min: number
  max: number
  gap: number
  disabled: ReadonlySet<number>
}

const NO_DISABLED: ReadonlySet<number> = new Set()

interface ThumbCollisionResult {
  values: number[]
  index: number
  swapped: boolean
}

function getThumbBounds(ctx: ThumbCollisionContext) {
  const { index, values, min, max, gap } = ctx
  const prevThumb = values[index - 1]
  const nextThumb = values[index + 1]
  return {
    min: prevThumb != null ? prevThumb + gap : min,
    max: nextThumb != null ? nextThumb - gap : max,
  }
}

function round(value: number) {
  return Math.round(value * 1e10) / 1e10
}

function handleNone(ctx: ThumbCollisionContext): ThumbCollisionResult {
  const { index, value, values } = ctx
  const bounds = getThumbBounds(ctx)
  const nextValues = values.slice()
  nextValues[index] = round(clampValue(value, bounds.min, bounds.max))
  return { values: nextValues, index, swapped: false }
}

// the nearest disabled thumbs on each side never move, so the dragged thumb (and any it pushes) stops before them
function getDisabledBounds(ctx: ThumbCollisionContext) {
  const { index, values, gap, disabled } = ctx
  let lower = -Infinity
  let upper = Infinity
  for (let i = index - 1; i >= 0; i--) {
    if (disabled.has(i)) {
      lower = values[i] + (index - i) * gap
      break
    }
  }
  for (let i = index + 1; i < values.length; i++) {
    if (disabled.has(i)) {
      upper = values[i] - (i - index) * gap
      break
    }
  }
  return { lower, upper }
}

function handlePush(ctx: ThumbCollisionContext): ThumbCollisionResult {
  const { index, value, values, min, max, gap } = ctx
  const nextValues = values.slice()

  // clamp the dragged thumb within absolute bounds (accounting for other thumbs' space)
  const walls = getDisabledBounds(ctx)
  const absoluteMin = Math.max(min + index * gap, walls.lower)
  const absoluteMax = Math.min(max - (values.length - 1 - index) * gap, walls.upper)
  nextValues[index] = round(clampValue(value, absoluteMin, absoluteMax))

  // push thumbs to the right if they overlap
  for (let i = index + 1; i < values.length; i++) {
    const minAllowed = nextValues[i - 1] + gap
    if (nextValues[i] < minAllowed) {
      nextValues[i] = round(minAllowed)
    }
  }

  // push thumbs to the left if they overlap
  for (let i = index - 1; i >= 0; i--) {
    const maxAllowed = nextValues[i + 1] - gap
    if (nextValues[i] > maxAllowed) {
      nextValues[i] = round(maxAllowed)
    }
  }

  return { values: nextValues, index, swapped: false }
}

function handleSwap(ctx: ThumbCollisionContext, startValue: number): ThumbCollisionResult {
  const { index, value, values, gap } = ctx

  const prevThumb = values[index - 1]
  const nextThumb = values[index + 1]

  // check if we're crossing over a neighbor
  const crossingNext = nextThumb != null && value >= nextThumb && value > startValue
  const crossingPrev = prevThumb != null && value <= prevThumb && value < startValue

  if (!crossingNext && !crossingPrev) {
    // no swap needed, just clamp within bounds
    return handleNone(ctx)
  }

  // determine which thumb we're swapping with
  const swapIndex = crossingNext ? index + 1 : index - 1
  if (ctx.disabled.has(swapIndex)) return handleNone(ctx)
  const nextValues = values.slice()

  // the dragged thumb takes the neighbor's position (clamped)
  const newCtx = { ...ctx, index: swapIndex }
  const bounds = getThumbBounds(newCtx)
  nextValues[swapIndex] = round(clampValue(value, bounds.min, bounds.max))

  // the neighbor thumb stays at its current position (becomes the "other" thumb)
  nextValues[index] = values[swapIndex]

  // ensure proper ordering after swap
  if (crossingNext && nextValues[index] > nextValues[swapIndex] - gap) {
    nextValues[index] = round(nextValues[swapIndex] - gap)
  } else if (crossingPrev && nextValues[index] < nextValues[swapIndex] + gap) {
    nextValues[index] = round(nextValues[swapIndex] + gap)
  }

  return { values: nextValues, index: swapIndex, swapped: true }
}

export function resolveThumbCollision(
  behavior: ThumbCollisionBehavior,
  index: number,
  value: number,
  values: number[],
  min: number,
  max: number,
  step: number,
  minStepsBetweenThumbs: number,
  startValue?: number,
  disabled: ReadonlySet<number> = NO_DISABLED,
): ThumbCollisionResult {
  // single thumb - no collision possible
  if (values.length === 1) {
    return { values: [round(clampValue(value, min, max))], index: 0, swapped: false }
  }

  const gap = step * minStepsBetweenThumbs
  const ctx: ThumbCollisionContext = { behavior, index, value, values, min, max, gap, disabled }

  switch (behavior) {
    case "push":
      return handlePush(ctx)
    case "swap":
      return handleSwap(ctx, startValue ?? values[index])
    case "none":
    default:
      return handleNone(ctx)
  }
}

export interface ValueLimits {
  min: number
  max: number
  step: number
  /** The least distance between two thumbs */
  gap: number
}

export function getLimits(prop: Ctx["prop"]): ValueLimits {
  const step = prop("step")
  return { min: prop("min"), max: prop("max"), step, gap: step * prop("minStepsBetweenThumbs") }
}

const snap = (value: number, { min, max, step }: ValueLimits) => snapValueToStep(value, min, max, step)

export function assertThumbsFit(count: number, limits: ValueLimits) {
  const { min, max, gap } = limits
  if (min <= max && round((count - 1) * gap) <= round(snap(max, limits) - min)) return
  throw new Error("[zag-js/slider] The configured `min`, `max`, `step` or `minStepsBetweenThumbs` values are invalid")
}

/** Resolves a value for every thumb. Takes no current value, since old positions must not limit new ones. */
export function resolveValues(values: number[], limits: ValueLimits): number[] {
  const { min, max, gap } = limits
  const lastStep = snap(max, limits)
  const result: number[] = []
  const sorted = values.map((value) => snap(value, limits)).sort((a, b) => a - b)
  sorted.forEach((value, index) => {
    const lower = index === 0 ? min : result[index - 1] + gap
    // leave room for the thumbs after this one
    const upper = lastStep - (sorted.length - 1 - index) * gap
    const resolved = clampValue(clampValue(value, lower, upper), min, lastStep)
    result.push(resolved === value ? value : round(resolved))
  })
  return result
}

/** Where one thumb can go between its neighbors in `values`. */
export function getThumbRange(values: number[], index: number, { min, max, gap }: ValueLimits) {
  return getValueRanges(values, min, max, gap)[index]
}

/** Moves one thumb, stopping at its neighbors in `values`. */
export function moveThumb(values: number[], index: number, next: number, limits: ValueLimits): number[] {
  const range = getThumbRange(values, index, limits)
  return setValueAtIndex(values, index, clampValue(snap(next, limits), range.min, range.max))
}

export function stepThumb(params: Pick<Ctx, "context" | "prop">, delta: number, index?: number) {
  const { context, prop } = params
  const idx = index ?? context.get("focusedIndex")
  const values = context.get("value")
  const value = values[idx]
  const scale = prop("scale")

  let next = value + delta
  if (scale !== "linear") {
    // Keys move along the track, so each press moves the thumb the same distance
    const distance = Math.abs(delta) >= prop("largeStep") ? 0.1 : 0.01
    const percent = getValuePercent(value, prop("min"), prop("max"), scale) + Math.sign(delta) * distance
    const scaled = getPercentValue(clampPercent(percent), prop("min"), prop("max"), prop("step"), scale)
    if (scaled !== value) next = scaled
  }

  return moveThumb(values, idx, next, getLimits(prop))
}

export function getClosestIndex(
  params: Pick<Ctx, "context" | "prop">,
  pointValue: number,
  disabled: ReadonlySet<number> = NO_DISABLED,
) {
  const { context } = params
  const values = context.get("value")

  let closestIndex = -1
  let minDistance = Infinity

  for (let i = 0; i < values.length; i++) {
    if (disabled.has(i)) continue
    const distance = Math.abs(values[i] - pointValue)
    // use <= to prefer later thumbs when distances are equal
    if (distance <= minDistance) {
      closestIndex = i
      minDistance = distance
    }
  }

  return closestIndex === -1 ? -1 : selectMovableThumb(params, closestIndex, disabled)
}

/** Hand a press on stacked thumbs to the one that can move toward the pointer */
export function resolveStackedThumb(
  values: number[],
  index: number,
  pointValue: number,
  disabled: ReadonlySet<number> = NO_DISABLED,
) {
  const value = values[index]
  const dir = pointValue < value ? -1 : pointValue > value ? 1 : 0
  if (dir === 0) return index
  let next = index
  while (values[next + dir] === value && !disabled.has(next + dir)) next += dir
  return next
}

export function selectMovableThumb(
  params: Pick<Ctx, "context" | "prop">,
  index: number,
  disabled: ReadonlySet<number> = NO_DISABLED,
) {
  const { context, prop } = params
  const values = context.get("value")
  const max = prop("max")
  const thumbValue = values[index]

  // when multiple thumbs are stacked at max, select the first enabled thumb (only one that can move)
  if (thumbValue === max) {
    let movableIndex = index
    while (movableIndex > 0 && values[movableIndex - 1] === max && !disabled.has(movableIndex - 1)) {
      movableIndex -= 1
    }
    return movableIndex
  }

  return index
}

/** Resolves the `origin` prop to a percent position (0-100) within `min`-`max`. */
export function getOriginPercent(
  origin: SliderOrigin,
  min: number,
  max: number,
  scale: NumberScale = "linear",
): number {
  if (typeof origin === "number") {
    return clampValue(100 * getValuePercent(origin, min, max, scale), 0, 100)
  }
  switch (origin) {
    case "end":
      return 100
    case "center":
      return 50
    case "start":
    default:
      return 0
  }
}

export function getFillSpan(params: Pick<Ctx, "computed" | "prop">): [number, number] {
  const { computed, prop } = params
  const percents = computed("valuePercent")
  if (percents.length > 1) return [percents[0], percents[percents.length - 1]]
  const origin = getOriginPercent(prop("origin"), prop("min"), prop("max"), prop("scale"))
  const value = percents[0]
  return value < origin ? [value, origin] : [origin, value]
}

export function getThumbExtent(params: Pick<Ctx, "context" | "prop">) {
  const { context, prop } = params
  if (prop("thumbAlignment") !== "contain") return 0
  const size = context.get("thumbSize")
  return (prop("orientation") === "vertical" ? size?.height : size?.width) ?? 0
}

export const toThumbSize = (size: number | Size | undefined): Size | null => {
  if (size == null) return null
  return typeof size === "number" ? { width: size, height: size } : size
}

/** Sets the value and remembers it, so `onValueChangeEnd` can report it. */
export function requestValue({ context, refs }: Pick<Ctx, "context" | "refs">, value: number[]) {
  refs.set("nextValue", value)
  context.set("value", value)
}
