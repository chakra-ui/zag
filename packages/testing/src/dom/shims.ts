/**
 * Fills in what simulated DOMs (jsdom, happy-dom) leave out, so models run there. Real browsers need none of it, and
 * nothing is replaced when it already exists. Returns a function that removes what it added.
 */
export function installDomShims(win: Window & typeof globalThis = window) {
  const restores: Array<() => void> = []

  function define<T extends object>(target: T, key: keyof T & string, value: unknown) {
    const own = Object.getOwnPropertyDescriptor(target, key)
    Object.defineProperty(target, key, { value, configurable: true, writable: true })
    restores.push(() => {
      if (own) Object.defineProperty(target, key, own)
      else delete (target as any)[key]
    })
  }

  class NoopObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }

  if (!win.ResizeObserver) define(win, "ResizeObserver", NoopObserver)
  if (!win.IntersectionObserver) define(win, "IntersectionObserver", NoopObserver)

  // jsdom runs frames on a 16ms interval, so listeners a machine attaches in the next frame miss input that follows at
  // once. Run them on the next task, like happy-dom
  if (/jsdom/i.test(win.navigator.userAgent)) {
    define(win, "requestAnimationFrame", (callback: FrameRequestCallback) =>
      win.setTimeout(() => callback(win.performance.now()), 0),
    )
    define(win, "cancelAnimationFrame", (id: number) => win.clearTimeout(id))
  }

  // Browsers focus an input when its text is selected; simulated DOMs don't, so an editable's input never gets focus
  if (hasNoLayout(win)) {
    for (const Input of [win.HTMLInputElement, win.HTMLTextAreaElement]) {
      const select = Input.prototype.select
      define(Input.prototype, "select", function (this: HTMLInputElement) {
        if (this.ownerDocument.activeElement !== this) this.focus()
        select.call(this)
      })
    }
  }

  // Machines that hit-test a point, like a toast group checking the pointer, would throw without it
  if (!win.document.elementFromPoint) define(win.document, "elementFromPoint", () => null)

  // The clipboard machine rejects without the Clipboard API, so a copy never reports success
  if (!win.navigator.clipboard) {
    let text = ""
    define(win.navigator, "clipboard", {
      writeText: async (value: string) => {
        text = value
      },
      readText: async () => text,
    })
  }

  const proto = win.Element.prototype
  if (!proto.scrollTo) define(proto, "scrollTo", function scrollTo() {})
  if (!proto.scrollIntoView) define(proto, "scrollIntoView", function scrollIntoView() {})

  // No layout means every element has no client rects, so focus utilities treat all of them as hidden and skip them.
  // Report one rect for elements that aren't hidden or inside something hidden
  if (hasNoLayout(win)) {
    const original = proto.getClientRects
    define(proto, "getClientRects", function getClientRects(this: Element) {
      if (!isRendered(this, win)) return original.call(this)
      const rect = new win.DOMRect(0, 0, 1, 1)
      return Object.assign([rect], { item: (index: number) => (index === 0 ? rect : null) })
    })
  }

  return () => {
    for (const restore of restores.reverse()) restore()
  }
}

function hasNoLayout(win: Window) {
  const probe = win.document.createElement("div")
  probe.textContent = "x"
  win.document.body.append(probe)
  const empty = probe.getClientRects().length === 0
  probe.remove()
  return empty
}

function isRendered(el: Element, win: Window) {
  for (let node: Element | null = el; node; node = node.parentElement) {
    if (node.hasAttribute("hidden")) return false
    const style = win.getComputedStyle(node)
    if (style.display === "none" || style.visibility === "hidden") return false
  }
  return el.isConnected
}
