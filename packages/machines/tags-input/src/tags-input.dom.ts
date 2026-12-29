import type { Scope } from "@zag-js/core"
import { escapeSelectorValue, isElementHidden, queryAll } from "@zag-js/dom-query"
import { warn } from "@zag-js/utils/guard"
import { next, prev } from "@zag-js/utils/array"
import { dispatchInputValueEvent } from "@zag-js/dom-query/form"
import type { ItemProps } from "./tags-input.types"
import { parts } from "./tags-input.anatomy"

// ID generators — kept for ARIA attributes in connect
export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getInputId = (ctx: Scope) => ctx.ids?.input ?? `${ctx.id}:input`
export const getClearTriggerId = (ctx: Scope) => ctx.ids?.clearBtn ?? `${ctx.id}:clear-btn`
export const getHiddenInputId = (ctx: Scope) => ctx.ids?.hiddenInput ?? `${ctx.id}:hidden-input`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`
export const getControlId = (ctx: Scope) => ctx.ids?.control ?? `${ctx.id}:control`
export const getItemId = (ctx: Scope, opt: ItemProps) =>
  ctx.ids?.item?.(opt) ?? `${ctx.id}:tag:${opt.value}:${opt.index}`
export const getItemRemoveTriggerId = (ctx: Scope, opt: ItemProps) =>
  ctx.ids?.itemRemoveTrigger?.(opt) ?? `${getItemId(ctx, opt)}-remove-trigger`
export const getItemInputId = (ctx: Scope, opt: ItemProps) =>
  ctx.ids?.itemInput?.(opt) ?? `${getItemId(ctx, opt)}-input`

export const getValueOfItemId = (ctx: Scope, value: string[], id: string | null) => {
  if (id == null) return null
  return value.find((value, index) => getItemId(ctx, { value, index }) === id) ?? null
}

export const getEditInputId = (id: string) => `${id}-input`

// Element lookups — use querySelector with merged data attributes
export const getEditInputEl = (ctx: Scope, id: string) => ctx.getById<HTMLInputElement>(getEditInputId(id))

export const getItemEls = (ctx: Scope) => ctx.queryAll(ctx.selector(parts.item))
export const getTagInputEl = (ctx: Scope, opt: ItemProps) => ctx.getById<HTMLInputElement>(getItemInputId(ctx, opt))
export const getRootEl = (ctx: Scope) => ctx.query<HTMLDivElement>(ctx.selector(parts.root))
export const getInputEl = (ctx: Scope) => ctx.query<HTMLInputElement>(ctx.selector(parts.input))
/** The one input for the whole value. Inputs rendered per value are `type="hidden"` */
export const getHiddenInputEl = (ctx: Scope) =>
  ctx.query<HTMLInputElement>(`${ctx.selector(parts.hiddenInput)}:not([type="hidden"])`)
export const getTagElements = (ctx: Scope) => {
  const tags = ctx.queryAll(`${ctx.selector(parts.itemPreview)}:not([data-disabled])`)
  // The preview hides itself while its tag is edited, so ask the tag
  return tags.filter((el) => !isElementHidden(el.closest(ctx.selector(parts.item)) ?? el))
}
export const getFirstEl = (ctx: Scope) => getTagElements(ctx)[0]
export const getLastEl = (ctx: Scope) => getTagElements(ctx)[getTagElements(ctx).length - 1]
export const getPrevEl = (ctx: Scope, id: string) => {
  const els = getTagElements(ctx)
  return prev(
    els,
    els.findIndex((el) => el.id === id),
    { loop: false },
  )
}
export const getNextEl = (ctx: Scope, id: string) => {
  const els = getTagElements(ctx)
  return next(
    els,
    els.findIndex((el) => el.id === id),
    { loop: false },
  )
}

export const getTagElAtIndex = (ctx: Scope, index: number) => getTagElements(ctx)[index]
export const getIndexOfId = (ctx: Scope, id: string) => getTagElements(ctx).findIndex((el) => el.id === id)
export const isInputFocused = (ctx: Scope) => ctx.isActiveElement(getInputEl(ctx))

export const getTagValue = (ctx: Scope, id: string | null) => {
  if (!id) return null
  const tagEl = ctx.getById(id)
  return tagEl?.dataset.value ?? null
}

export const setHoverIntent = (el: Element) => {
  const tagEl = el.closest<HTMLElement>("[data-tags-input-item-preview]")
  if (!tagEl) return
  tagEl.dataset.removeIntent = ""
}

export const clearHoverIntent = (el: Element) => {
  const tagEl = el.closest<HTMLElement>("[data-tags-input-item-preview]")
  if (!tagEl) return
  delete tagEl.dataset.removeIntent
}

export const dispatchInputEvent = (ctx: Scope, value: string) => {
  const inputEl = getHiddenInputEl(ctx)
  if (!inputEl) return
  dispatchInputValueEvent(inputEl, { value })
}

export const warnOnMissingHiddenInputs = (ctx: Scope, name: string | undefined, value: string[]) => {
  if (!name) return
  const inputEl = getHiddenInputEl(ctx)
  if (!inputEl) {
    warn("[zag-js/tags-input] `name` is set but the hidden input isn't rendered. Render `getHiddenInputProps()`.")
    return
  }
  if (value.length === 0) return
  const valueInputEls = queryAll(
    inputEl.form ?? ctx.getDoc(),
    `input[type="hidden"][name="${escapeSelectorValue(name)}"]`,
  )
  warn(
    valueInputEls.length === 0,
    "[zag-js/tags-input] No tags are submitted. Render `getHiddenInputProps({ value })` for each tag.",
  )
}
