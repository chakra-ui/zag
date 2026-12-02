import { getComputedStyle } from "../computed-style"
import { addDomEvent } from "../event"
import { addGlobalEvent } from "../global-event"
import { getDocument } from "../node"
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
      el.style.height = "auto"
      let newHeight: number

      if (style.boxSizing === "content-box") {
        newHeight = el.scrollHeight - (parseFloat(style.paddingTop) + parseFloat(style.paddingBottom))
      } else {
        newHeight = el.scrollHeight + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
      }

      if (style.maxHeight !== "none" && newHeight > parseFloat(style.maxHeight)) {
        if (style.overflowY === "hidden") {
          el.style.overflowY = "scroll"
        }
        newHeight = parseFloat(style.maxHeight)
      } else if (style.overflowY !== "hidden") {
        el.style.overflowY = "hidden"
      }

      el.style.height = `${newHeight}px`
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

  const cleanups = [
    addDomEvent(el, "input", resize),
    addDomEvent(el.form, "reset", resize),
    doc.fonts ? addGlobalEvent(doc.fonts, "loadingdone", resize) : undefined,
    resizeObserverContentBox.observe(el, resize),
    attributeObserver.observe(el, () => resize()),
  ]

  return () => {
    frame.cancel()
    restoreValue()
    cleanups.forEach((fn) => fn?.())
  }
}
