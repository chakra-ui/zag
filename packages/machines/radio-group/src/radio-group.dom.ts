import type { Scope } from "@zag-js/core"
import { parts } from "./radio-group.anatomy"
import { escapeSelectorValue } from "@zag-js/dom-query"

// ID generators — kept for ARIA attributes in connect
export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`
export const getItemId = (ctx: Scope, value: string) => ctx.ids?.item?.(value) ?? `${ctx.id}:radio:${value}`
export const getItemHiddenInputId = (ctx: Scope, value: string) =>
  ctx.ids?.itemHiddenInput?.(value) ?? `${ctx.id}:radio-input:${value}`
export const getItemControlId = (ctx: Scope, value: string) =>
  ctx.ids?.itemControl?.(value) ?? `${ctx.id}:radio-control:${value}`
export const getItemLabelId = (ctx: Scope, value: string) =>
  ctx.ids?.itemLabel?.(value) ?? `${ctx.id}:radio-label:${value}`

// Element lookups — use querySelector with merged data attributes
export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getItemHiddenInputEl = (ctx: Scope, value: string) =>
  ctx.query<HTMLInputElement>(`${ctx.selector(parts.hiddenInput)}[value="${escapeSelectorValue(value)}"]`)

export const getFirstEnabledInputEl = (ctx: Scope) =>
  getRootEl(ctx)?.querySelector<HTMLInputElement>("input:not(:disabled)")
export const getFirstEnabledAndCheckedInputEl = (ctx: Scope) =>
  getRootEl(ctx)?.querySelector<HTMLInputElement>("input:not(:disabled):checked")

export const getInputEls = (ctx: Scope) => {
  return ctx.queryAll<HTMLInputElement>(`${ctx.selector(parts.item)} input[type=radio]`)
}
export const getLabelEl = (ctx: Scope) => ctx.getById(getLabelId(ctx))
