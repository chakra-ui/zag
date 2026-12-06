import type { Scope } from "@zag-js/core"
import { parts } from "./number-flow.anatomy"
import { DIGIT_TRACK_TRANSITION, getTrackTransform } from "./number-flow.style"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getValueTextId = (ctx: Scope) => ctx.ids?.valueText ?? `${ctx.id}:value-text`

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getDigitTrackEl = (ctx: Scope, place: number) =>
  ctx.query(`${ctx.selector(parts.digitTrack)}[data-place="${place}"]`)
export const getDigitTrackEls = (ctx: Scope) => ctx.queryAll(ctx.selector(parts.digitTrack))
export const isDigitTrackEl = (ctx: Scope, el: Element | null): el is HTMLElement =>
  !!el?.matches?.(ctx.selector(parts.digitTrack))

export const setTrackTransform = (el: HTMLElement, counter: number) => {
  el.style.transform = getTrackTransform(counter)
}

/** Moves a track without a transition, then restores it. */
export function snapTrack(el: HTMLElement, counter: number) {
  el.style.transition = "none"
  setTrackTransform(el, counter)
  void el.offsetHeight
  el.style.transition = DIGIT_TRACK_TRANSITION
}
