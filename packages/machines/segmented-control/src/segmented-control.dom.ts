import type { Scope } from "@zag-js/core"
import { escapeSelectorValue, isElementHidden } from "@zag-js/dom-query"
import { next, prev } from "@zag-js/utils/array"
import { parts } from "./segmented-control.anatomy"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`
export const getItemId = (ctx: Scope, value: string) => ctx.ids?.item?.(value) ?? `${ctx.id}:item:${value}`
export const getItemTextId = (ctx: Scope, value: string) => ctx.ids?.itemText?.(value) ?? `${ctx.id}:item-text:${value}`
export const getHiddenInputId = (ctx: Scope) => ctx.ids?.hiddenInput ?? `${ctx.id}:input`
export const getIndicatorId = (ctx: Scope) => ctx.ids?.indicator ?? `${ctx.id}:indicator`

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getLabelEl = (ctx: Scope) => ctx.getById(getLabelId(ctx))
export const getIndicatorEl = (ctx: Scope) => ctx.query(ctx.selector(parts.indicator))
export const getHiddenInputEl = (ctx: Scope) => ctx.query<HTMLInputElement>(ctx.selector(parts.hiddenInput))

export const getItemEls = (ctx: Scope) => ctx.queryAll<HTMLButtonElement>(ctx.selector(parts.item))
export const getEnabledItemEls = (ctx: Scope) =>
  getItemEls(ctx).filter((el) => !el.disabled && !el.hasAttribute("data-disabled") && !isElementHidden(el))

export const getItemEl = (ctx: Scope, value: string | null) => {
  if (value == null) return null
  return ctx.query<HTMLButtonElement>(`${ctx.selector(parts.item)}[data-value="${escapeSelectorValue(value)}"]`)
}

export type FocusTarget = "next" | "prev" | "first" | "last"

export const getFocusTargetEl = (ctx: Scope, from: string | null, to: FocusTarget, loop: boolean) => {
  const els = getEnabledItemEls(ctx)
  if (to === "first") return els[0]
  if (to === "last") return els[els.length - 1]
  const index = els.findIndex((el) => el.dataset.value === from)
  return to === "next" ? next(els, index, { loop }) : prev(els, index, { loop })
}

export const getOffsetRect = (el: HTMLElement) => ({
  x: el.offsetLeft,
  y: el.offsetTop,
  width: el.offsetWidth,
  height: el.offsetHeight,
})
