import { contains, getDocument } from "./node"
import { AnimationFrame } from "./raf"

type Target = HTMLElement | EventTarget | null | undefined

export function getActiveElement(rootNode: Document | ShadowRoot): HTMLElement | null {
  let activeElement = rootNode.activeElement as HTMLElement | null
  while (activeElement?.shadowRoot) {
    const el = activeElement.shadowRoot.activeElement as HTMLElement | null
    if (!el || el === activeElement) break
    else activeElement = el
  }
  return activeElement
}

/**
 * Whether the active element is outside all `containers` (the document body doesn't count).
 * Use it before restoring focus, so focus that app code or the user moved elsewhere is kept.
 */
export function isFocusOutside(activeEl: Element | null, containers: Target[]) {
  if (!activeEl || activeEl === getDocument(activeEl).body) return false
  return !containers.some((container) => contains(container, activeEl))
}

export function isActiveElement(element: Element | null | undefined): boolean {
  if (!element) return false
  const rootNode = element.getRootNode() as Document | ShadowRoot

  return getActiveElement(rootNode) === element
}

/**
 * Focus `el` unless it's already the active element in its root.
 */
export function focusElement(el: HTMLElement | null | undefined, options?: FocusOptions): void {
  if (!el) return
  if (isActiveElement(el)) return
  el.focus(options)
}

export interface TryFocusOptions {
  retries?: number
  guard?: () => boolean
  focusOptions?: FocusOptions
}

/**
 * Focus the element returned by `getEl`, retrying across animation frames
 * until it exists. Returns a cleanup function that cancels any pending retry.
 */
export function tryFocusElement(
  getEl: () => HTMLElement | null | undefined,
  options: TryFocusOptions = {},
): VoidFunction {
  const { retries = 5, guard, focusOptions } = options
  const frame = AnimationFrame.create()
  let remaining = retries

  const attempt = () => {
    if (guard && !guard()) return
    const el = getEl()
    if (el) {
      focusElement(el, focusOptions)
      return
    }
    if (remaining-- > 0) frame.request(attempt)
  }

  attempt()
  return frame.cleanup
}
