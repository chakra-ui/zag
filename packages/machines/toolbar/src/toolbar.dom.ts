import type { Scope } from "@zag-js/core"
import { isElementHidden } from "@zag-js/dom-query"
import { scrollToNearest } from "@zag-js/dom-query/scroll"
import { next, prev } from "@zag-js/utils/array"
import { parts } from "./toolbar.anatomy"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `toolbar:${ctx.id}`
export const getItemId = (ctx: Scope, value: string) => ctx.ids?.item?.(value) ?? `toolbar:${ctx.id}:item:${value}`
export const getGroupId = (ctx: Scope, value: string) => ctx.ids?.group?.(value) ?? `toolbar:${ctx.id}:group:${value}`

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const isItemEl = (ctx: Scope, el: HTMLElement | null) => !!el?.matches(ctx.selector(parts.item))

export const getElements = (ctx: Scope): HTMLElement[] => {
  const root = getRootEl(ctx)
  if (!root) return []
  const els = ctx.queryAll<HTMLElement>(`${ctx.selector(parts.item)}, [data-toggle-group-item]`)
  return els.filter((el) => {
    if (el.closest(ctx.selector(parts.root)) !== root || isElementHidden(el)) return false
    return !el.hasAttribute("data-disabled") || el.hasAttribute("data-focusable-when-disabled")
  })
}

export const getFirstEl = (ctx: Scope) => getElements(ctx)[0]
export const getLastEl = (ctx: Scope) => {
  const els = getElements(ctx)
  return els[els.length - 1]
}

export const hasFocusableItem = (ctx: Scope) => getElements(ctx).some((el) => el.tabIndex === 0)

export const getNextEl = (ctx: Scope, loopFocus: boolean) => {
  const id = ctx.getActiveElement()?.id
  const els = getElements(ctx)
  return id
    ? next(
        els,
        els.findIndex((el) => el.id === id),
        { loop: loopFocus },
      )
    : els[0]
}

export const getPrevEl = (ctx: Scope, loopFocus: boolean) => {
  const id = ctx.getActiveElement()?.id
  const els = getElements(ctx)
  return id
    ? prev(
        els,
        els.findIndex((el) => el.id === id),
        { loop: loopFocus },
      )
    : els[0]
}

export const focusItem = (ctx: Scope, el: HTMLElement | null | undefined) => {
  if (!el) return
  el.focus({ preventScroll: true })
  scrollToNearest(el, { rootEl: getRootEl(ctx) })
}
