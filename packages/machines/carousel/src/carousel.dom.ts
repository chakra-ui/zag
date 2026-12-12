import type { Scope } from "@zag-js/core"
import { queryAll } from "@zag-js/dom-query"
import { getTabbables } from "@zag-js/dom-query/tabbable"
import { parts } from "./carousel.anatomy"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getItemId = (ctx: Scope, index: number) => ctx.ids?.item?.(index) ?? `${ctx.id}:item:${index}`
export const getItemGroupId = (ctx: Scope) => ctx.ids?.itemGroup ?? `${ctx.id}:item-group`
export const getNextTriggerId = (ctx: Scope) => ctx.ids?.nextTrigger ?? `${ctx.id}:next-trigger`
export const getPreviousTriggerId = (ctx: Scope) => ctx.ids?.previousTrigger ?? `${ctx.id}:previous-trigger`
export const getIndicatorGroupId = (ctx: Scope) => ctx.ids?.indicatorGroup ?? `${ctx.id}:indicator-group`
export const getIndicatorId = (ctx: Scope, index: number) =>
  ctx.ids?.indicator?.(index) ?? `${ctx.id}:indicator:${index}`

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getItemGroupEl = (ctx: Scope) => ctx.query(ctx.selector(parts.itemGroup))
export const getItemEl = (ctx: Scope, index: number) =>
  ctx.query(`${ctx.selector(parts.item)}[data-index="${index}"]:not([data-clone])`)
/** The real slides, without loop copies */
export const getItemEls = (ctx: Scope) => queryAll(getItemGroupEl(ctx), `[${parts.item.attr}]:not([data-clone])`)
export const isCloneEl = (el: Element) => el.hasAttribute("data-clone")
/** The real slide at `index`, not a loop copy */
export const isSlideEl = (el: HTMLElement, index: number) => el.dataset.index === String(index) && !isCloneEl(el)
export const isFirstSlideEl = (el: HTMLElement) => isSlideEl(el, 0)
export const getIndicatorEl = (ctx: Scope, page: number) =>
  ctx.query(`${ctx.selector(parts.indicator)}[data-index="${page}"]`)

// Copies are aria-hidden, so their controls must not take focus either
export const syncCloneTabIndex = (ctx: Scope) => {
  const clones = queryAll(getItemGroupEl(ctx), `[${parts.item.attr}][data-clone]`)
  for (const clone of clones) {
    for (const el of getTabbables(clone)) el.tabIndex = -1
  }
}

export const syncTabIndex = (ctx: Scope) => {
  const el = getItemGroupEl(ctx)
  if (!el) return
  const tabbables = getTabbables(el)
  el.setAttribute("tabindex", tabbables.length > 0 ? "-1" : "0")
}

/** One lap: the distance from the first slide to its copy after the last. 0 without copies */
export const getLoopLength = (ctx: Scope, horizontal: boolean) => {
  const first = getItemEl(ctx, 0)
  const copy = queryAll(getItemGroupEl(ctx), `[${parts.item.attr}][data-index="0"][data-clone]`).find(
    (el) => first && first.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
  )
  if (!first || !copy) return 0
  return horizontal ? copy.offsetLeft - first.offsetLeft : copy.offsetTop - first.offsetTop
}
