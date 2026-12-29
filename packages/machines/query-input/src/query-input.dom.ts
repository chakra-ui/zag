import type { Scope } from "@zag-js/core"
import { parts } from "./query-input.anatomy"
import { escapeSelectorValue } from "@zag-js/dom-query"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `query-input:${ctx.id}`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `query-input:${ctx.id}:label`
export const getControlId = (ctx: Scope) => ctx.ids?.control ?? `query-input:${ctx.id}:control`
export const getInputId = (ctx: Scope) => ctx.ids?.input ?? `query-input:${ctx.id}:input`
export const getHighlightId = (ctx: Scope) => ctx.ids?.highlight ?? `query-input:${ctx.id}:highlight`
export const getClearTriggerId = (ctx: Scope) => ctx.ids?.clearTrigger ?? `query-input:${ctx.id}:clear-trigger`
export const getPositionerId = (ctx: Scope) => ctx.ids?.positioner ?? `query-input:${ctx.id}:positioner`
export const getContentId = (ctx: Scope) => ctx.ids?.content ?? `query-input:${ctx.id}:content`
export const getListId = (ctx: Scope) => ctx.ids?.list ?? `query-input:${ctx.id}:list`
export const getItemGroupId = (ctx: Scope, id: string | number) =>
  ctx.ids?.itemGroup?.(id) ?? `query-input:${ctx.id}:group:${id}`
export const getItemGroupLabelId = (ctx: Scope, id: string | number) =>
  ctx.ids?.itemGroupLabel?.(id) ?? `query-input:${ctx.id}:group-label:${id}`
export const getItemId = (ctx: Scope, value: string) => ctx.ids?.item?.(value) ?? `query-input:${ctx.id}:item:${value}`

export const getInputEl = (ctx: Scope) => ctx.query<HTMLInputElement>(ctx.selector(parts.input))
export const getHighlightEl = (ctx: Scope) => ctx.query(ctx.selector(parts.highlight))
export const getControlEl = (ctx: Scope) => ctx.query(ctx.selector(parts.control))
export const getContentEl = (ctx: Scope) => ctx.query(ctx.selector(parts.content))
export const getListEl = (ctx: Scope) => ctx.query(ctx.selector(parts.list))
export const getPositionerEl = (ctx: Scope) => ctx.query(ctx.selector(parts.positioner))
export const getClearTriggerEl = (ctx: Scope) => ctx.query(ctx.selector(parts.clearTrigger))
export const getItemEl = (ctx: Scope, value: string | null) => {
  if (value == null) return null
  return ctx.query(`${ctx.selector(parts.item)}[data-value="${escapeSelectorValue(value)}"]`)
}
