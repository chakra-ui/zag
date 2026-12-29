import type { Scope } from "@zag-js/core"
import { closest, contains, getParentElement, queryAll } from "@zag-js/dom-query"
import { parts } from "./field.anatomy"
import type { ValidityMatch } from "./field.types"

export type FieldControlElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? ctx.id
export const getItemControlId = (ctx: Scope, item: string, target?: string) =>
  ctx.ids?.control && item === target ? ctx.ids.control : `${ctx.id}:item:${item}`
export const getDirectControlId = (ctx: Scope) => ctx.ids?.control ?? `${ctx.id}:control`
export const getControlId = (ctx: Scope, target?: string) =>
  target ? getItemControlId(ctx, target, target) : getDirectControlId(ctx)
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`
export const getErrorTextId = (ctx: Scope, match?: ValidityMatch | boolean, id?: string) => {
  if (id) return id
  if (typeof match === "string") return `${ctx.id}:error-text:${match}`
  return ctx.ids?.errorText ?? `${ctx.id}:error-text`
}
export const getHelperTextId = (ctx: Scope, value?: string) =>
  value ? `${ctx.id}:helper-text:${value}` : (ctx.ids?.helperText ?? `${ctx.id}:helper-text`)

export const getRootEl = (ctx: Scope) => ctx.query(ctx.selector(parts.root))
export const getControlEl = (ctx: Scope, target?: string) => ctx.getById<FieldControlElement>(getControlId(ctx, target))

const getVisibleIds = (els: HTMLElement[]) => els.filter((el) => !el.hidden && el.id).map((el) => el.id)

export const getVisibleErrorTextIds = (ctx: Scope) =>
  getVisibleIds(ctx.queryAll<HTMLElement>(ctx.selector(parts.errorText)))
export const getVisibleHelperTextIds = (ctx: Scope) =>
  getVisibleIds(ctx.queryAll<HTMLElement>(ctx.selector(parts.helperText)))

// Fieldset parts carry the fieldset machine id: `data-fieldset-root="<id>"`
export const getFieldsetEl = (ctx: Scope) => {
  const rootEl = getRootEl(ctx)
  const parentEl = rootEl ? getParentElement(rootEl) : null
  return closest(parentEl, "[data-fieldset-root]")
}

export const getFieldsetErrorTextId = (fieldsetEl: HTMLElement) => {
  const fieldsetId = fieldsetEl.getAttribute("data-fieldset-root")
  for (const el of queryAll(fieldsetEl, "[data-fieldset-error-text]")) {
    // skip error texts owned by nested fieldsets
    if (el.getAttribute("data-fieldset-error-text") !== fieldsetId) continue
    if (!el.hidden && el.id) return el.id
  }
  return null
}

const CONTROL_SELECTOR = "input:not([type=button],[type=submit],[type=reset],[type=image]), select, textarea"

/** The `target` item's control, or every control in the root outside nested fields */
export function getControlEls(ctx: Scope, target?: string): FieldControlElement[] {
  if (target) {
    const el = getControlEl(ctx, target)
    return el ? [el] : []
  }
  const rootEl = getRootEl(ctx)
  if (!rootEl) return []
  return queryAll<FieldControlElement>(rootEl, CONTROL_SELECTOR).filter(
    (el) => closest(el, "[data-field-root]") === rootEl,
  )
}

/** Whether a node is in the root, or in a popup a control in the root opened */
export function isInsideField(ctx: Scope, node: Node | null) {
  const rootEl = getRootEl(ctx)
  if (!rootEl || !node) return false
  if (contains(rootEl, node)) return true
  for (const el of queryAll(rootEl, "[aria-controls], [aria-owns]")) {
    const ids = `${el.getAttribute("aria-controls") ?? ""} ${el.getAttribute("aria-owns") ?? ""}`.split(/\s+/)
    for (const id of ids) {
      if (id && contains(ctx.getById(id), node)) return true
    }
  }
  return false
}
