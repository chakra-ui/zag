import type { Scope } from "@zag-js/core"
import { dispatchInputValueEvent } from "@zag-js/dom-query/form"
import { parts } from "./scroll-picker.anatomy"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`
export const getViewportId = (ctx: Scope) => ctx.ids?.viewport ?? `${ctx.id}:viewport`
export const getHiddenInputId = (ctx: Scope) => ctx.ids?.hiddenInput ?? `${ctx.id}:input`

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getLabelEl = (ctx: Scope) => ctx.query(ctx.selector(parts.label))
export const getViewportEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.viewport))
export const getHiddenInputEl = (ctx: Scope) => ctx.query<HTMLInputElement>(ctx.selector(parts.hiddenInput))

export const dispatchChangeEvent = (ctx: Scope, value: string | null) => {
  const inputEl = getHiddenInputEl(ctx)
  if (!inputEl) return
  dispatchInputValueEvent(inputEl, { value: value ?? "" })
}
