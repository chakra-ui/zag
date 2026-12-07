import type { Scope } from "@zag-js/core"
import { setElementChecked } from "@zag-js/dom-query"
import type { CheckedState } from "./checkbox.types"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `checkbox:${ctx.id}`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `checkbox:${ctx.id}:label`
export const getControlId = (ctx: Scope) => ctx.ids?.control ?? `checkbox:${ctx.id}:control`
export const getHiddenInputId = (ctx: Scope) => ctx.ids?.hiddenInput ?? `checkbox:${ctx.id}:input`
export const getRootEl = (ctx: Scope) => ctx.getById(getRootId(ctx))
export const getLabelEl = (ctx: Scope) => ctx.getById(getLabelId(ctx))
export const getHiddenInputEl = (ctx: Scope) => ctx.getById<HTMLInputElement>(getHiddenInputId(ctx))

export const syncHiddenInput = (ctx: Scope, checked: CheckedState) => {
  const inputEl = getHiddenInputEl(ctx)
  if (!inputEl) return
  setElementChecked(inputEl, checked === true)
  inputEl.indeterminate = checked === "indeterminate"
}
