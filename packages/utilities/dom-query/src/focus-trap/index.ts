import { getDocument, getWindow, isElementVisible } from "../node"
import { raf } from "../raf"
import { whenNode } from "../when-node"
import { FocusTrap } from "./focus-trap"
import type { DeactivateOptions, FocusTarget, FocusTrapOptions } from "./types"

type ElementOrGetter = HTMLElement | null | (() => HTMLElement | null)
type ElementsOrGetter = ElementOrGetter | ElementOrGetter[]

export interface TrapFocusOptions extends Omit<FocusTrapOptions, "document"> {
  /**
   * Whether `Escape` deactivates the trap; a function is only called when `Escape` is pressed.
   * @default false
   */
  escapeDeactivates?: boolean | ((event: KeyboardEvent) => boolean) | undefined
  /**
   * Whether a click outside is let through without deactivating; ignored when `clickOutsideDeactivates` is `true`.
   * @default true
   */
  allowOutsideClick?: boolean | ((event: MouseEvent | TouchEvent) => boolean) | undefined
  /**
   * Whether to skip scrolling the focused element into view, which can jump a modal back to the top.
   * @default true
   */
  preventScroll?: boolean | undefined
  /**
   * Whether to delay initial focus so the activating event isn't captured by an element inside the trap.
   * @default false
   */
  delayInitialFocus?: boolean | undefined
  /**
   * Element focused when the trap has no tabbable elements; it needs a negative `tabindex`.
   * Defaults to the first container.
   */
  fallbackFocus?: FocusTarget | undefined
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

  // Registered first, so the trap still activates before effects that run on the same frame
  const cancelFrame = raf(activate, getWindow(getRootNode?.() ?? resolve(elements[0])))

  // Activate early when the content is already visible, so focus happens within the user gesture (iOS keyboard)
  const cancelEarly = whenNode(
    () => resolve(elements[0]),
    (node) => {
      if (isElementVisible(node)) activate()
    },
    { defer: true, getRootNode },
  )

  // `options` lets a caller deactivate without returning focus
  return function destroy(options?: DeactivateOptions) {
    trap?.deactivate(options)
    cancelFrame()
    cancelEarly()
  }
}

export { FocusTrap, type DeactivateOptions, type FocusTrapOptions }
