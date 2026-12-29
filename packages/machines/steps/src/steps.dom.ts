import type { Scope } from "@zag-js/core"
import { escapeSelectorValue } from "@zag-js/dom-query"
import { parts } from "./steps.anatomy"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getListId = (ctx: Scope) => ctx.ids?.list ?? `${ctx.id}:list`
export const getTriggerId = (ctx: Scope, value: string) => ctx.ids?.triggerId?.(value) ?? `${ctx.id}:trigger:${value}`
export const getContentId = (ctx: Scope, value: string) => ctx.ids?.contentId?.(value) ?? `${ctx.id}:content:${value}`

export const getTriggerEl = (ctx: Scope, value: string) =>
  ctx.query(`${ctx.selector(parts.trigger)}[data-value="${escapeSelectorValue(value)}"]`)

export const getCompletedContentEl = (ctx: Scope) => ctx.query(`${ctx.selector(parts.content)}[data-type="complete"]`)
