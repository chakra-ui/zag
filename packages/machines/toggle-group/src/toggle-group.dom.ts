import type { Scope } from "@zag-js/core"
import { isElementHidden } from "@zag-js/dom-query"
import { scrollToNearest } from "@zag-js/dom-query/scroll"
import { next, prev } from "@zag-js/utils/array"
import { parts } from "./toggle-group.anatomy"

// ID generators — kept for ARIA attributes in connect
export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getItemId = (ctx: Scope, value: string) => ctx.ids?.item?.(value) ?? `${ctx.id}:${value}`

// Element lookups — use querySelector with merged data attributes
export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getElements = (ctx: Scope) => {
  const items = ctx.queryAll(`${ctx.selector(parts.item)}:not([data-disabled])`)
  return items.filter((el) => !isElementHidden(el))
}
export const getFirstEl = (ctx: Scope) => getElements(ctx)[0]
export const getLastEl = (ctx: Scope) => {
  const els = getElements(ctx)
  return els[els.length - 1]
}
/** The first pressed item, else the first item: where focus enters the group */
export const getEntryEl = (ctx: Scope) => {
  const els = getElements(ctx)
  return els.find((el) => el.hasAttribute("data-pressed")) ?? els[0]
}
export const hasFocusableItem = (ctx: Scope) => getElements(ctx).some((el) => el.tabIndex === 0)
export const getItemEl = (ctx: Scope, value: string) => getElements(ctx).find((el) => el.dataset.value === value)
export const getNextEl = (ctx: Scope, value: string, loopFocus: boolean) => {
  const els = getElements(ctx)
  return next(
    els,
    els.findIndex((el) => el.dataset.value === value),
    { loop: loopFocus },
  )
}
export const getPrevEl = (ctx: Scope, value: string, loopFocus: boolean) => {
  const els = getElements(ctx)
  return prev(
    els,
    els.findIndex((el) => el.dataset.value === value),
    { loop: loopFocus },
  )
}

export const focusItem = (ctx: Scope, el: HTMLElement | null | undefined) => {
  if (!el) return
  el.focus({ preventScroll: true })
  scrollToNearest(el, { rootEl: getRootEl(ctx) })
}
