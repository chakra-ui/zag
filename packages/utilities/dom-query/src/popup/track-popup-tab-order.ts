import { addGlobalEvent } from "../event"
import { contains, isHTMLElement } from "../node"
import { getActiveElement } from "../focus"
import { isFocusable, isTabbable } from "../tabbable/tabbable"
import type { MaybeElementOrFn } from "../types"

/** Preserves the trigger's Tab order when popup content renders elsewhere in the document. */
export function trackPopupTabOrder(popup: MaybeElementOrFn, opener: MaybeElementOrFn) {
  const doc = (resolveElement(popup) ?? resolveElement(opener))?.ownerDocument ?? document

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Tab" || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return

    const trigger = resolveElement(opener)
    const content = resolveElement(popup)
    const active = getActiveElement(doc)
    if (!trigger || !content || !active) return

    const inside = contains(content, active) || event.composedPath().includes(content)
    if (active === trigger && event.shiftKey) return
    if (!inside && active !== trigger && !event.shiftKey) return

    const stops = getTabOrder([content])
    const fallback = isFocusable(content) ? content : undefined
    const first = stops[0] ?? fallback
    const last = stops.at(-1) ?? fallback
    const position = stops.indexOf(active)

    if (active === trigger) {
      if (first) moveFocus(event, first)
      return
    }

    if (!inside) {
      if (last && active === getNextPageStop(trigger, content)) moveFocus(event, last)
      return
    }

    if (event.shiftKey && (active === first || (active === content && position < 0))) {
      moveFocus(event, trigger)
      return
    }

    if (!event.shiftKey && (active === last || !stops.length)) {
      const next = getNextPageStop(trigger, content)
      if (next) moveFocus(event, next)
      return
    }

    if (active === content && position < 0 && first) {
      moveFocus(event, first)
      return
    }

    // Native Tab can jump past the portal when crossing positive tab indices.
    const adjacent = position < 0 ? undefined : stops[position + (event.shiftKey ? -1 : 1)]
    if (adjacent && (active.tabIndex > 0 || adjacent.tabIndex > 0)) moveFocus(event, adjacent)
  }

  // Run after content handlers so nested controls can handle Tab themselves.
  return addGlobalEvent(doc, "keydown", onKeyDown)
}

function moveFocus(event: KeyboardEvent, target: HTMLElement) {
  event.preventDefault()
  target.focus({ preventScroll: true })
}

function resolveElement(value: MaybeElementOrFn) {
  return typeof value === "function" ? value() : (value ?? null)
}

interface TabStop {
  index: number
  elements: HTMLElement[]
}

/** Each shadow root and slot has its own sequential focus navigation order. */
function getTabOrder(elements: Iterable<Element>, anchor?: HTMLElement, exclude?: HTMLElement) {
  function ordered(stops: TabStop[]) {
    const positive = stops.filter((stop) => stop.index > 0).sort((a, b) => a.index - b.index)
    return [...positive, ...stops.filter((stop) => stop.index <= 0)].flatMap((stop) => stop.elements)
  }

  function walk(elements: Iterable<Element>, stops: TabStop[]) {
    for (const element of elements) {
      if (!isHTMLElement(element) || element === exclude || element.hasAttribute("inert")) continue

      const shadowRoot = element.shadowRoot
      const slot = element.localName === "slot" ? (element as HTMLSlotElement) : null
      const canTabToElement =
        !shadowRoot?.delegatesFocus &&
        isTabbable(element) &&
        !element.matches(":disabled") &&
        (element.tabIndex <= 0 || isFocusable(element))
      const ownStop = element === anchor || canTabToElement
      const index = element.hasAttribute("tabindex") ? element.tabIndex : 0

      if (shadowRoot || slot) {
        if (index < 0) {
          if (element === anchor) stops.push({ index, elements: [element] })
          continue
        }
        const children = slot?.assignedElements({ flatten: true })
        const inner: TabStop[] = []
        walk(shadowRoot?.children ?? (children?.length ? children : element.children), inner)
        const nestedStops = ordered(inner)
        if (ownStop) nestedStops.unshift(element)
        stops.push({ index, elements: nestedStops })
      } else {
        if (ownStop) stops.push({ index, elements: [element] })
        walk(element.children, stops)
      }
    }
  }

  const stops: TabStop[] = []
  walk(elements, stops)
  return ordered(stops)
}

function getNextPageStop(trigger: HTMLElement, content: HTMLElement) {
  const stops = getTabOrder(trigger.ownerDocument.body.children, trigger, content)
  const index = stops.indexOf(trigger)
  if (index < 0) return
  return stops.slice(index + 1).find((element) => !element.closest("[aria-hidden=true]"))
}
