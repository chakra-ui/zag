import type { Scope } from "@zag-js/core"
import { prefersReducedMotion, queryAll } from "@zag-js/dom-query"
import { getTabbables } from "@zag-js/dom-query/tabbable"
import { parts } from "./carousel.anatomy"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getItemId = (ctx: Scope, index: number) => ctx.ids?.item?.(index) ?? `${ctx.id}:item:${index}`
export const getViewportId = (ctx: Scope) => ctx.ids?.viewport ?? `${ctx.id}:viewport`
export const getNextTriggerId = (ctx: Scope) => ctx.ids?.nextTrigger ?? `${ctx.id}:next-trigger`
export const getPreviousTriggerId = (ctx: Scope) => ctx.ids?.previousTrigger ?? `${ctx.id}:previous-trigger`
export const getIndicatorGroupId = (ctx: Scope) => ctx.ids?.indicatorGroup ?? `${ctx.id}:indicator-group`
export const getIndicatorId = (ctx: Scope, index: number) =>
  ctx.ids?.indicator?.(index) ?? `${ctx.id}:indicator:${index}`

/* -----------------------------------------------------------------------------
 * Elements
 * -----------------------------------------------------------------------------*/

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getViewportEl = (ctx: Scope) => ctx.query(ctx.selector(parts.viewport))
export const getIndicatorEl = (ctx: Scope, page: number) =>
  ctx.query(`${ctx.selector(parts.indicator)}[data-index="${page}"]`)

// Real slides, without loop copies
export const getItemEls = (ctx: Scope) => queryAll(getViewportEl(ctx), `[${parts.item.attr}]:not([data-clone])`)
export const getItemEl = (ctx: Scope, index: number) =>
  ctx.query(`${ctx.selector(parts.item)}[data-index="${index}"]:not([data-clone])`)
export const getClosestItemEl = (ctx: Scope, el: HTMLElement | null) =>
  el?.closest<HTMLElement>(`${ctx.selector(parts.item)}:not([data-clone])`)

export const isCloneEl = (el: Element) => el.hasAttribute("data-clone")
export const isSlideEl = (el: HTMLElement, index: number) => el.dataset.index === String(index) && !isCloneEl(el)
export const isFirstSlideEl = (el: HTMLElement) => isSlideEl(el, 0)

/* -----------------------------------------------------------------------------
 * Tab order
 * -----------------------------------------------------------------------------*/

export const hasTabbables = (ctx: Scope) => {
  const el = getViewportEl(ctx)
  return !!el && getTabbables(el).length > 0
}

// Copies are aria-hidden, so their controls must not take focus either
export const syncCloneTabIndex = (ctx: Scope) => {
  const clones = queryAll(getViewportEl(ctx), `[${parts.item.attr}][data-clone]`)
  for (const clone of clones) {
    for (const el of getTabbables(clone)) el.tabIndex = -1
  }
}

/* -----------------------------------------------------------------------------
 * Scrolling
 * -----------------------------------------------------------------------------*/

export const getScrollPosition = (el: HTMLElement, horizontal: boolean) => (horizontal ? el.scrollLeft : el.scrollTop)

export interface ScrollToPositionOptions {
  horizontal: boolean
  position: number
  behavior: ScrollBehavior
}

export const scrollToPosition = (el: HTMLElement, { horizontal, position, behavior }: ScrollToPositionOptions) => {
  el.scrollTo({ [horizontal ? "left" : "top"]: position, behavior })
}

export const getScrollBehavior = (ctx: Scope): ScrollBehavior =>
  prefersReducedMotion(ctx.getWin()) ? "instant" : "smooth"

/** One lap: the distance from the first slide to its copy after the last. 0 without copies */
export const getLoopLength = (ctx: Scope, horizontal: boolean) => {
  const first = getItemEl(ctx, 0)
  const copy = queryAll(getViewportEl(ctx), `[${parts.item.attr}][data-index="0"][data-clone]`).find(
    (el) => first && first.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
  )
  if (!first || !copy) return 0
  return horizontal ? copy.offsetLeft - first.offsetLeft : copy.offsetTop - first.offsetTop
}
