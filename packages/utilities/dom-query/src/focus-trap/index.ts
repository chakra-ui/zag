import { getDocument } from "../node"
import { raf } from "../raf"
import { FocusTrap } from "./focus-trap"
import type { DeactivateOptions, FocusTrapOptions } from "./types"

type ElementOrGetter = HTMLElement | null | (() => HTMLElement | null)
type ElementsOrGetter = ElementOrGetter | ElementOrGetter[]

export interface TrapFocusOptions extends Omit<FocusTrapOptions, "document"> {}

export function trapFocus(el: ElementsOrGetter, options: TrapFocusOptions = {}) {
  let trap: FocusTrap | undefined
  const cleanup = raf(() => {
    const elements = Array.isArray(el) ? el : [el]
    const resolvedElements = elements
      .map((e) => (typeof e === "function" ? e() : e))
      .filter((e): e is HTMLElement => e != null)

    if (resolvedElements.length === 0) return

    const primaryEl = resolvedElements[0]

    trap = new FocusTrap(resolvedElements, {
      escapeDeactivates: false,
      allowOutsideClick: true,
      preventScroll: true,
      returnFocusOnDeactivate: true,
      delayInitialFocus: false,
      fallbackFocus: primaryEl,
      ...options,
      document: getDocument(primaryEl),
    })

    try {
      trap.activate()
    } catch {}
  })

  // `options` lets a caller deactivate without returning focus
  return function destroy(options?: DeactivateOptions) {
    trap?.deactivate(options)
    cleanup()
  }
}

export { FocusTrap, type DeactivateOptions, type FocusTrapOptions }
