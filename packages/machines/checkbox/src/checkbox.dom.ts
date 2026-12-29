import type { Scope } from "@zag-js/core"
import { setElementChecked } from "@zag-js/dom-query/form"
import { parts } from "./checkbox.anatomy"
import type { CheckedState } from "./checkbox.types"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`
export const getControlId = (ctx: Scope) => ctx.ids?.control ?? `${ctx.id}:control`
export const getHiddenInputId = (ctx: Scope) => ctx.ids?.hiddenInput ?? `${ctx.id}:input`
export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getHiddenInputEl = (ctx: Scope) => ctx.query<HTMLInputElement>(ctx.selector(parts.hiddenInput))
export const getLabelEl = (ctx: Scope) => ctx.getById(getLabelId(ctx))

export const syncHiddenInput = (ctx: Scope, checked: CheckedState) => {
  const inputEl = getHiddenInputEl(ctx)
  if (!inputEl) return
  setElementChecked(inputEl, checked === true)
  inputEl.indeterminate = checked === "indeterminate"
}
