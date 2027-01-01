import { noop } from "@zag-js/utils/functions"
import { addDomEvent } from "../event"
import { getActiveElement } from "../focus"
import { contains, getDocument, getWindow, isElementHidden, isShadowRoot } from "../node"
import { createSharedMutationObserver } from "../observe/mutation-observer"
import { AnimationFrame } from "../raf"
import { whenNode } from "../when-node"

const observer = /* @__PURE__ */ createSharedMutationObserver({
  childList: true,
  subtree: true,
  attributeFilter: ["hidden", "disabled", "inert", "style", "class"],
})

export interface LostItem {
  /** The item that had focus, which may have left the page. Unset without `getItemEls` */
  itemEl: HTMLElement | undefined
  /** The items after it, then the ones before it, nearest first */
  nearestEls: HTMLElement[]
}

export interface FocusRecoveryOptions {
  /** The items in `content`, in order */
  getItemEls?: (() => HTMLElement[]) | undefined
  /**
   * Where focus goes when it's lost, in order: the first one still shown wins, else `content`
   * @default the nearest items
   */
  getFallbackEls?: ((lost: LostItem) => Array<HTMLElement | null | undefined>) | undefined
  /** The root the content is queried from, observed until it mounts */
  getRootNode?: (() => Node) | undefined
}

/**
 * Keeps focus in `content` when the element focused inside it is removed, hidden, disabled or made inert,
 * which drops focus to the body. Focus that moved somewhere else is left alone.
 * In a list, pass `getItemEls` to keep the user's place. A getter waits for the content to mount.
 */
export function trackFocusRecovery(
  content: HTMLElement | null | (() => HTMLElement | null),
  options: FocusRecoveryOptions = {},
) {
  if (typeof content === "function") {
    return whenNode(content, (node) => attach(node, options), { defer: true, getRootNode: options.getRootNode })
  }
  return content ? attach(content, options) : noop
}

function attach(content: HTMLElement, options: FocusRecoveryOptions): VoidFunction {
  const doc = getDocument(content)
  const root = content.getRootNode()
  const frame = AnimationFrame.create()

  const getFocusedEl = () => getActiveElement(isShadowRoot(root) ? root : doc) ?? getActiveElement(doc)

  let focusedEl: HTMLElement | null = null
  // Read while focus is inside: once an element leaves, its place is gone
  let itemEls: HTMLElement[] = []
  let itemEl: HTMLElement | undefined

  function syncFocusedEl() {
    const activeEl = getFocusedEl()
    if (!contains(content, activeEl)) return
    focusedEl = activeEl
    syncItems()
  }

  function syncItems() {
    itemEls = options.getItemEls?.() ?? []
    itemEl = itemEls.find((el) => contains(el, focusedEl))
  }

  function isFocusDropped() {
    const activeEl = getActiveElement(doc)
    return activeEl == null || activeEl === doc.body
  }

  function recover() {
    if (!focusedEl || !isFocusDropped()) return
    const lostEl = focusedEl
    focusedEl = null
    // A deliberate blur, or a click on empty page, leaves the element in place
    if (!isGone(lostEl)) return

    const lost = getLostItem()
    // The item comes first: only a control inside it may have gone away
    const fallbackEls = [lost.itemEl, ...(options.getFallbackEls?.(lost) ?? lost.nearestEls)]
    const target = fallbackEls.find((el) => el && !isGone(el)) ?? content
    target.focus({ preventScroll: true })
  }

  function getLostItem(): LostItem {
    if (!itemEl) return { itemEl, nearestEls: [] }
    const index = itemEls.indexOf(itemEl)
    return { itemEl, nearestEls: [...itemEls.slice(index + 1), ...itemEls.slice(0, index).reverse()] }
  }

  // Style, `disabled` and `inert` changes drop focus only after the next style recalc
  function check() {
    // Once the current update is done, so the fallback reads its result
    queueMicrotask(recover)
    frame.request(recover, getWindow(content))
  }

  function isGone(el: HTMLElement) {
    return !el.isConnected || !contains(content, el) || isElementHidden(el) || el.matches(":disabled")
  }

  syncFocusedEl()

  // Capture: an item may stop its focus events from bubbling
  const capture = { capture: true }

  const cleanups = [
    // Not the event target: a focus handler can move focus on before this `focusin` is dispatched
    addDomEvent(content, "focusin", syncFocusedEl, capture),
    addDomEvent(
      content,
      "focusout",
      (event) => {
        // Focus is moving to a real element: nothing to recover
        if (!event.relatedTarget) return check()
        if (!contains(content, event.relatedTarget as Node)) focusedEl = null
      },
      capture,
    ),
    observer.observe(content, () => {
      if (!focusedEl) return
      if (!isGone(focusedEl)) syncItems()
      check()
    }),
  ]

  return () => {
    focusedEl = null
    frame.cancel()
    cleanups.forEach((fn) => fn())
  }
}
