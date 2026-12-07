import { getComputedStyle, getDocument, getNodeName, getParentNode, getWindow, isHTMLElement } from "@zag-js/dom-query"

export const autoresizeTextarea = (el: HTMLTextAreaElement | null) => {
  if (!el) return

  const style = getComputedStyle(el)

  const win = getWindow(el)
  const doc = getDocument(el)

  const resize = () => {
    requestAnimationFrame(() => {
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

  el.addEventListener("input", resize)
  el.form?.addEventListener("reset", resize)

  // Prefer the framework's own value tracker when present.
  const ownDescriptor = Object.getOwnPropertyDescriptor(el, "value")
  const descriptor = ownDescriptor?.set
    ? ownDescriptor
    : Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")

  if (descriptor?.set) {
    Object.defineProperty(el, "value", {
      ...descriptor,
      set(newValue: string) {
        descriptor.set?.call(this, newValue)
        resize()
      },
    })
  }

  // Height changes come from `resize` itself, so only a new width needs a re-measure
  let lastWidth: number | undefined
  const resizeObserver = new win.ResizeObserver(([entry]) => {
    const width = entry.contentRect.width
    if (width === lastWidth) return
    lastWidth = width
    requestAnimationFrame(() => resize())
  })
  resizeObserver.observe(el)

  const attrObserver = new win.MutationObserver(() => resize())
  attrObserver.observe(el, { attributes: true, attributeFilter: ["rows", "placeholder"] })

  doc.fonts?.addEventListener("loadingdone", resize)

  return () => {
    el.removeEventListener("input", resize)
    el.form?.removeEventListener("reset", resize)
    doc.fonts?.removeEventListener("loadingdone", resize)
    resizeObserver.disconnect()
    attrObserver.disconnect()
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
