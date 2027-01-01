import { getDocument, getWindow, isElementVisible, raf, whenNode } from "@zag-js/dom-query"
import { FocusTrap } from "./focus-trap"
import type { FocusTrapOptions } from "./types"

type ElementOrGetter = HTMLElement | null | (() => HTMLElement | null)
type ElementsOrGetter = ElementOrGetter | ElementOrGetter[]

export interface TrapFocusOptions extends Omit<FocusTrapOptions, "document"> {
  /**
   * The root the node is queried from, observed while the node is deferred
   */
  getRootNode?: (() => Node) | undefined
}

export function trapFocus(el: ElementsOrGetter, options: TrapFocusOptions = {}) {
  const { getRootNode, ...trapOptions } = options
  const elements = Array.isArray(el) ? el : [el]
  const resolve = (e: ElementOrGetter) => (typeof e === "function" ? e() : e)

  let trap: FocusTrap | undefined
  const activate = () => {
    if (trap) return
    const resolvedElements = elements.map(resolve).filter((e): e is HTMLElement => e != null)

    if (resolvedElements.length === 0) return

    const primaryEl = resolvedElements[0]

    trap = new FocusTrap(resolvedElements, {
      escapeDeactivates: false,
      allowOutsideClick: true,
      preventScroll: true,
      returnFocusOnDeactivate: true,
      delayInitialFocus: false,
      fallbackFocus: primaryEl,
      ...trapOptions,
      document: getDocument(primaryEl),
    })

    try {
      trap.activate()
    } catch {}
  }

  // Registered first, so the trap still activates before effects that run on the same frame (like aria-hidden)
  const cancelFrame = raf(activate, getWindow(getRootNode?.() ?? resolve(elements[0])))

  // Activate early when the content is already visible, so focus happens within the user gesture (iOS keyboard)
  const cancelEarly = whenNode(
    () => resolve(elements[0]),
    (node) => {
      if (isElementVisible(node)) activate()
    },
    { defer: true, getRootNode },
  )

  return function destroy() {
    trap?.deactivate()
    cancelFrame()
    cancelEarly()
  }
}

export { FocusTrap, type FocusTrapOptions }
