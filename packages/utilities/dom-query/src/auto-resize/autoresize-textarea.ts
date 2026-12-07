import { getComputedStyle } from "../style"
import { addDomEvent, addGlobalEvent } from "../event"
import { getDocument, getNodeName, getParentNode, getWindow, isHTMLElement } from "../node"
import { createSharedMutationObserver, resizeObserverContentBox } from "../observe"
import { AnimationFrame } from "../raf"

const attributeObserver = /* @__PURE__ */ createSharedMutationObserver({ attributeFilter: ["rows", "placeholder"] })

export const autoresizeTextarea = (el: HTMLTextAreaElement | null) => {
  if (!el) return

  const style = getComputedStyle(el)

  const doc = getDocument(el)
  const frame = AnimationFrame.create()

  const resize = () => {
    frame.request(() => {
      // Collapsing to measure shortens the page, which clamps its scroll position
      const restoreScroll = saveScrollPositions(el)

      el.style.height = "auto"
      let newHeight: number

      if (style.boxSizing === "content-box") {
        newHeight = el.scrollHeight - (parseFloat(style.paddingTop) + parseFloat(style.paddingBottom))
      } else {
        newHeight = el.scrollHeight + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
      }

      // CSS applies `max-height` (in any unit), so only check whether the text still overflows
      el.style.height = `${newHeight}px`
      const capped = style.maxHeight !== "none" && el.scrollHeight - el.clientHeight > 1

      if (capped) {
        if (style.overflowY === "hidden") {
          el.style.overflowY = "scroll"
        }
      } else if (style.overflowY !== "hidden") {
        el.style.overflowY = "hidden"
      }

      restoreScroll()
    })
  }

  // Prefer the framework's own value tracker when present.
  const ownDescriptor = Object.getOwnPropertyDescriptor(el, "value")
  const descriptor = ownDescriptor?.set
    ? ownDescriptor
    : Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")

  function set(this: HTMLTextAreaElement, newValue: string) {
    descriptor!.set!.call(this, newValue)
    resize()
  }

  if (descriptor?.set) {
    Object.defineProperty(el, "value", { ...descriptor, set })
  }

  const restoreValue = () => {
    // leave it if something redefined `value` after us
    if (Object.getOwnPropertyDescriptor(el, "value")?.set !== set) return
    if (ownDescriptor) Object.defineProperty(el, "value", ownDescriptor)
    else delete (el as { value?: string }).value
  }

  // Height changes come from `resize` itself, so only a new width needs a re-measure
  let lastWidth: number | undefined
  const onResize = (entry: ResizeObserverEntry) => {
    const width = entry.contentRect.width
    if (width === lastWidth) return
    lastWidth = width
    resize()
  }

  const cleanups = [
    addDomEvent(el, "input", resize),
    addDomEvent(el.form, "reset", resize),
    doc.fonts ? addGlobalEvent(doc.fonts, "loadingdone", resize) : undefined,
    resizeObserverContentBox.observe(el, onResize),
    attributeObserver.observe(el, () => resize()),
  ]

  return () => {
    frame.cancel()
    restoreValue()
    cleanups.forEach((fn) => fn?.())
  }
}

function saveScrollPositions(el: HTMLElement) {
  const win = getWindow(el)
  const { scrollX, scrollY } = win

  // Walk the composed tree, so scroll containers outside a shadow root are found too
  const scrolled: Array<[HTMLElement, number]> = []
  let node: Node = el
  while (getNodeName(node) !== "html") {
    node = getParentNode(node)
    if (isHTMLElement(node) && node.scrollTop) scrolled.push([node, node.scrollTop])
  }

  // "instant" so `scroll-behavior: smooth` doesn't animate the restore
  return () => {
    for (const [parent, top] of scrolled) {
      if (parent.scrollTop !== top) parent.scrollTo({ top, behavior: "instant" })
    }
    if (win.scrollX !== scrollX || win.scrollY !== scrollY) {
      win.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" })
    }
  }
}
