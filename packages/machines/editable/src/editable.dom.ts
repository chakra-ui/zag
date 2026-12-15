import type { Scope } from "@zag-js/core"
import { type InputSelection, recordCursor, restoreCursor } from "@zag-js/dom-query/caret"
import { escapeSelectorValue } from "@zag-js/dom-query"
import { parts } from "./editable.anatomy"

// ID generators — only for parts referenced by ARIA attributes
export const getPreviewId = (ctx: Scope) => ctx.ids?.preview ?? `${ctx.id}:preview`
export const getInputId = (ctx: Scope) => ctx.ids?.input ?? `${ctx.id}:input`

// Element lookups — use querySelector with merged data attributes
export const getInputEl = (ctx: Scope) => ctx.query<HTMLInputElement>(ctx.selector(parts.input))
export const getPreviewEl = (ctx: Scope, value?: string | null) =>
  ctx.query<HTMLElement>(ctx.selector(parts.preview) + itemSelector(value))

// a single field's parts carry no `data-value`
const itemSelector = (value?: string | null) => (value ? `[data-value="${escapeSelectorValue(value)}"]` : "")

export const syncInputValue = (ctx: Scope, value: string, typed?: InputSelection) => {
  const inputEl = getInputEl(ctx)
  if (!inputEl) return
  const selection = typed ?? recordCursor(inputEl)
  // assign even if unchanged: React's value tracker only sees assignments
  inputEl.value = value
  if (selection && selection.value !== value) restoreCursor(inputEl, selection)
}
