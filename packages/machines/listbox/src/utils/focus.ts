import { getActiveElement } from "@zag-js/dom-query"

/** Focuses `el` unless it already has focus, leaving scrolling to the scroll effect */
export function focusWithoutScroll(el: HTMLElement | null) {
  if (!el) return
  if (getActiveElement(el.getRootNode() as Document | ShadowRoot) === el) return
  el.focus({ preventScroll: true })
}
