import { noop } from "@zag-js/utils/functions"
import { addDomEvent } from "../event"
import { getActiveElement } from "../focus"
import { contains, getDocument, isElementHidden, isShadowRoot } from "../node"
import { createSharedMutationObserver } from "../observe/mutation-observer"
import { AnimationFrame } from "../raf"
import { whenNode } from "../when-node"

const observer = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["hidden", "disabled", "inert", "style", "class"],
})

export interface FocusRecoveryOptions {
  /** Where focus goes when it's lost, in order: the first one still shown wins, else `content` */
  getFallbackEls?: (() => Array<HTMLElement | null | undefined>) | undefined
}

/**
 * Keeps focus in `content` when the element focused inside it is removed, hidden, disabled or made inert,
 * which drops focus to the body. Focus that moved somewhere else is left alone.
 * A getter waits for the content to mount.
 */
export function trackFocusRecovery(
  content: HTMLElement | null | (() => HTMLElement | null),
  options: FocusRecoveryOptions = {},
) {
  if (typeof content === "function") return whenNode(content, (node) => attach(node, options), { defer: true })
  return content ? attach(content, options) : noop
}

function attach(content: HTMLElement, options: FocusRecoveryOptions): VoidFunction {
  const doc = getDocument(content)
  const root = content.getRootNode()
  const frame = AnimationFrame.create()

  const getFocusedEl = () => getActiveElement(isShadowRoot(root) ? root : doc) ?? getActiveElement(doc)

  let focusedEl: HTMLElement | null = null
  const initial = getFocusedEl()
  if (contains(content, initial)) focusedEl = initial

  function isLost() {
    if (!focusedEl) return false
    // A deliberate blur, or a click on empty page, leaves the element in place
    if (!isGone(focusedEl)) return false
    const activeEl = getActiveElement(doc)
    return activeEl == null || activeEl === doc.body
  }

  function recover() {
    if (!isLost()) return
    focusedEl = null
    const fallback = options.getFallbackEls?.().find((el) => el && !isGone(el))
    const target = fallback ?? content
    target?.focus({ preventScroll: true })
  }

  // Style, `disabled` and `inert` changes drop focus only after the next style recalc
  function check() {
    recover()
    frame.request(recover)
  }

  function isGone(el: HTMLElement) {
    return !el.isConnected || !contains(content, el) || isElementHidden(el) || el.matches(":disabled")
  }

  const cleanups = [
    addDomEvent(content, "focusin", () => {
      // Not the event target: a focus handler can move focus on before this `focusin` is dispatched
      const activeEl = getFocusedEl()
      if (contains(content, activeEl)) focusedEl = activeEl
    }),
    addDomEvent(content, "focusout", (event) => {
      // Focus is moving to a real element: nothing to recover
      if (!event.relatedTarget) return check()
      if (!contains(content, event.relatedTarget as Node)) focusedEl = null
    }),
    observer.observe(content, () => {
      if (focusedEl) check()
    }),
  ]

  return () => {
    frame.cancel()
    cleanups.forEach((fn) => fn())
  }
}
