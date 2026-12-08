import type { Scope } from "@zag-js/core"
import { setCaret } from "@zag-js/dom-query/caret"
import * as dom from "./query-input.dom"
import type { ApplySuggestionDetails, Token } from "./query-input.types"

/** The default `applySuggestion`: the suggestion's text replaces the token under the caret */
export function replaceActiveToken(details: ApplySuggestionDetails) {
  const { value, caret, activeToken, text } = details
  const start = activeToken?.start ?? caret
  const end = activeToken?.end ?? caret
  return { value: value.slice(0, start) + text + value.slice(end), caret: start + text.length }
}

export function restoreCaret(scope: Scope, caret: number) {
  setCaret(dom.getInputEl(scope), caret)
  syncScroll(scope)
}

/** The highlight layer sits behind the input and scrolls with it */
export function syncScroll(scope: Scope) {
  const inputEl = dom.getInputEl(scope)
  const highlightEl = dom.getHighlightEl(scope)
  if (!inputEl || !highlightEl) return
  highlightEl.scrollLeft = inputEl.scrollLeft
}

/** An item's `type`, when it has a string one */
export function getItemType(item: unknown) {
  const type = (item as { type?: unknown } | null)?.type
  return typeof type === "string" ? type : undefined
}

export function isSameToken(a: Token, b: Token | null) {
  return !!b && a.start === b.start && a.end === b.end
}
