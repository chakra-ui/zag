import type { Scope } from "@zag-js/core"
import { escapeSelectorValue, query, queryAll } from "@zag-js/dom-query"
import { type InputSelection, restoreCursor, setCaretToEnd } from "@zag-js/dom-query/caret"
import { dispatchInputValueEvent } from "@zag-js/dom-query/form"
import { warn } from "@zag-js/utils/guard"
import { parts } from "./combobox.anatomy"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`
export const getControlId = (ctx: Scope) => ctx.ids?.control ?? `${ctx.id}:control`
export const getInputId = (ctx: Scope) => ctx.ids?.input ?? `${ctx.id}:input`
export const getContentId = (ctx: Scope) => ctx.ids?.content ?? `${ctx.id}:content`
export const getListId = (ctx: Scope) => ctx.ids?.list ?? `${ctx.id}:list`
export const getPositionerId = (ctx: Scope) => ctx.ids?.positioner ?? `${ctx.id}:positioner`
export const getTriggerId = (ctx: Scope) => ctx.ids?.trigger ?? `${ctx.id}:trigger`
export const getClearTriggerId = (ctx: Scope) => ctx.ids?.clearTrigger ?? `${ctx.id}:clear-trigger`
export const getItemGroupId = (ctx: Scope, id: string | number) =>
  ctx.ids?.itemGroup?.(id) ?? `${ctx.id}:optgroup:${id}`
export const getItemGroupLabelId = (ctx: Scope, id: string | number) =>
  ctx.ids?.itemGroupLabel?.(id) ?? `${ctx.id}:optgroup-label:${id}`
export const getHiddenInputId = (ctx: Scope) => ctx.ids?.hiddenInput ?? `${ctx.id}:hidden-input`
export const getItemId = (ctx: Scope, id: string) => ctx.ids?.item?.(id) ?? `${ctx.id}:option:${id}`
export const getChipId = (ctx: Scope, value: string) => ctx.ids?.chip?.(value) ?? `${ctx.id}:chip:${value}`

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getChipGroupEl = (ctx: Scope) => ctx.query(ctx.selector(parts.chipGroup))
export const getChipEls = (ctx: Scope) => ctx.queryAll(ctx.selector(parts.chip))
export const getContentEl = (ctx: Scope) => ctx.query(ctx.selector(parts.content))
export const getListEl = (ctx: Scope) => ctx.query(ctx.selector(parts.list))
/** The one input for the whole value. Inputs rendered per value are `type="hidden"` */
export const getHiddenInputEl = (ctx: Scope) =>
  ctx.query<HTMLInputElement>(`${ctx.selector(parts.hiddenInput)}:not([type="hidden"])`)
export const getInputEl = (ctx: Scope) => ctx.query<HTMLInputElement>(ctx.selector(parts.input))
export const getPositionerEl = (ctx: Scope) => ctx.query(ctx.selector(parts.positioner))
export const getControlEl = (ctx: Scope) => ctx.query(ctx.selector(parts.control))
export const getTriggerEl = (ctx: Scope) => ctx.query(ctx.selector(parts.trigger))
export const getClearTriggerEl = (ctx: Scope) => ctx.query(ctx.selector(parts.clearTrigger))
export const getSelectAllEl = (ctx: Scope) => ctx.query(`${ctx.selector(parts.item)}[data-type="select-all"]`)

/** Whether a pinned option is rendered and showing, so the keyboard can reach it */
export const isShown = (el: HTMLElement | null) => !!el && !el.hidden
/** The element holding the options: the content, or the list when an inline combobox renders no content */
export const getItemContainerEl = (ctx: Scope) => getContentEl(ctx) ?? getListEl(ctx)

export const getItemEl = (ctx: Scope, value: string | null) => {
  if (value == null) return null
  const selector = `[role=option][data-value="${escapeSelectorValue(value)}"]`
  return query(getItemContainerEl(ctx), selector)
}

export const focusInputEl = (ctx: Scope) => {
  const inputEl = getInputEl(ctx)
  if (ctx.isActiveElement(inputEl)) return
  inputEl?.focus({ preventScroll: true })
  setCaretToEnd(inputEl)
}
export const focusTriggerEl = (ctx: Scope) => {
  const triggerEl = getTriggerEl(ctx)
  if (ctx.isActiveElement(triggerEl)) return
  triggerEl?.focus({ preventScroll: true })
}

export const syncInputValue = (ctx: Scope, value: string, typed?: InputSelection) => {
  const inputEl = getInputEl(ctx)
  if (!inputEl) return
  // assign even if unchanged: React's value tracker only sees assignments
  inputEl.value = value
  restoreCursor(inputEl, typed)
}

export const setHiddenInputValue = (ctx: Scope, value: string) => {
  dispatchInputValueEvent(getHiddenInputEl(ctx), { value })
}
export const getChipEl = (ctx: Scope, value: string) =>
  ctx.query(`${ctx.selector(parts.chip)}[data-value="${escapeSelectorValue(value)}"]`)
export const getLabelEl = (ctx: Scope) => ctx.getById(getLabelId(ctx))

export const warnOnMissingHiddenInputs = (ctx: Scope, name: string | undefined, value: string[], multiple: boolean) => {
  if (!name) return
  const inputEl = getHiddenInputEl(ctx)
  if (!inputEl) {
    warn("[zag-js/combobox] `name` is set but the hidden input isn't rendered. Render `getHiddenInputProps()`.")
    return
  }
  if (!multiple || value.length === 0) return
  const valueInputEls = queryAll(
    inputEl.form ?? ctx.getDoc(),
    `input[type="hidden"][name="${escapeSelectorValue(name)}"]`,
  )
  warn(
    valueInputEls.length === 0,
    "[zag-js/combobox] No values are submitted. With `multiple`, render `getHiddenInputProps({ value })` for each value.",
  )
}
