import type { Scope } from "@zag-js/core"
import { isElementHidden } from "@zag-js/dom-query"
import { scrollToNearest } from "@zag-js/dom-query/scroll"
import { next, prev } from "@zag-js/utils/array"
import { parts } from "./toolbar.anatomy"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `toolbar:${ctx.id}`
export const getGroupId = (ctx: Scope, value: string) => ctx.ids?.group?.(value) ?? `toolbar:${ctx.id}:group:${value}`

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const isItemEl = (ctx: Scope, el: HTMLElement | null) => !!el?.matches(ctx.selector(parts.item))

export const getElements = (ctx: Scope): HTMLElement[] => {
  const root = getRootEl(ctx)
  if (!root) return []
  const els = ctx.queryAll<HTMLElement>(ctx.selector(parts.item))
  return els.filter((el) => {
    if (el.closest(ctx.selector(parts.root)) !== root || isElementHidden(el)) return false
    if (el.matches(":disabled")) return false
    return !el.hasAttribute("data-disabled") || el.hasAttribute("data-focusable-when-disabled")
  })
}

export const getFirstEl = (ctx: Scope) => getElements(ctx)[0]
export const getLastEl = (ctx: Scope) => {
  const els = getElements(ctx)
  return els[els.length - 1]
}

export const hasFocusableItem = (ctx: Scope) => getElements(ctx).some((el) => el.tabIndex === 0)

const getActiveIndex = (ctx: Scope, els: HTMLElement[]) => {
  const active = ctx.getActiveElement()
  return active ? els.findIndex((el) => el === active || el.contains(active)) : -1
}

export const getNextEl = (ctx: Scope, loopFocus: boolean) => {
  const els = getElements(ctx)
  const index = getActiveIndex(ctx, els)
  return index === -1 ? els[0] : next(els, index, { loop: loopFocus })
}

export const getPrevEl = (ctx: Scope, loopFocus: boolean) => {
  const els = getElements(ctx)
  const index = getActiveIndex(ctx, els)
  return index === -1 ? els[0] : prev(els, index, { loop: loopFocus })
}

export const getItemEl = (ctx: Scope, value: string) =>
  getElements(ctx).find((el) => el.getAttribute("data-toolbar-value") === value)

export const focusItem = (ctx: Scope, el: HTMLElement | null | undefined) => {
  if (!el) return
  el.focus({ preventScroll: true })
  scrollToNearest(el, { rootEl: getRootEl(ctx) })
}
