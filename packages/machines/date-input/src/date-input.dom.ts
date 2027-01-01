import { queryAll } from "@zag-js/dom-query"
import type { Scope } from "@zag-js/core"
import { parts } from "./date-input.anatomy"

export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getLabelId = (ctx: Scope, index: number) => ctx.ids?.label?.(index) ?? `${ctx.id}:label:${index}`
export const getControlId = (ctx: Scope) => ctx.ids?.control ?? `${ctx.id}:control`
export const getSegmentGroupId = (ctx: Scope, index: number) =>
  ctx.ids?.segmentGroup?.(index) ?? `${ctx.id}:segment-group:${index}`
export const getHiddenInputId = (ctx: Scope, index: number) =>
  ctx.ids?.hiddenInput?.(index) ?? `${ctx.id}:hidden-input:${index}`

export const getHiddenInputEl = (ctx: Scope, index: number) =>
  ctx.query<HTMLInputElement>(`${ctx.selector(parts.hiddenInput)}[data-index="${index}"]`)
export const getControlEl = (ctx: Scope) => ctx.query(ctx.selector(parts.control))
export const getSegmentGroupEl = (ctx: Scope, index: number) =>
  ctx.query(`${ctx.selector(parts.segmentGroup)}[data-index="${index}"]`)
export const getFocusableSegmentEls = (groupEl: HTMLElement | null) =>
  queryAll<HTMLElement>(groupEl, `[${parts.segment.attr}][role="spinbutton"]`)
export const getSegmentEl = (groupEl: HTMLElement | null, type: string) =>
  groupEl?.querySelector<HTMLElement>(`[${parts.segment.attr}][data-type="${type}"]`)
export const getSegmentEls = (ctx: Scope) => queryAll<HTMLInputElement>(getControlEl(ctx), `[${parts.segment.attr}]`)

// Frameworks hold on to the text node, so reuse it
export const setSegmentText = (el: HTMLElement | null | undefined, text: string) => {
  if (!el || el.textContent === text) return
  const [first, ...rest] = Array.from(el.childNodes).filter((node) => node.nodeType === Node.TEXT_NODE)
  if (!first) return
  first.nodeValue = text
  rest.forEach((node) => (node.nodeValue = ""))
}
