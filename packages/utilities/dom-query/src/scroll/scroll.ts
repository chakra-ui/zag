import { getComputedStyle } from "../style"
import { contains, getWindow } from "../node"
import { prefersReducedMotion } from "../motion"
import { isScrollable } from "./overflow"

export interface ScrollOptions extends ScrollIntoViewOptions {
  rootEl: HTMLElement | null
}

export interface ScrollToElementOptions {
  rootEl: HTMLElement | null
  behavior?: ScrollBehavior | undefined
}

/** Like `el.scrollIntoView()`, but only scrolls `rootEl`, never the page around it */
export function scrollIntoView(el: HTMLElement | null | undefined, options?: ScrollOptions): void {
  const { rootEl, block = "start", behavior } = options || {}
  if (!el || !rootEl || !contains(rootEl, el)) return
  if (!isScrollable(rootEl)) return

  if (block === "nearest") {
    scrollToNearest(el, { rootEl, behavior })
    return
  }

  rootEl.scrollTo({
    top: getScrollTopToElement(el, rootEl, block),
    ...(behavior && { behavior: getBehavior(rootEl, behavior) }),
  })
}

/** The `scrollTop` of `rootEl` that aligns `el` with its start, center or end, like `scrollIntoView({ block })` */
export function getScrollTopToElement(
  el: HTMLElement,
  rootEl: HTMLElement,
  block: "start" | "center" | "end" = "start",
): number {
  const elRect = el.getBoundingClientRect()
  let distance = elRect.top
  let scale = 1

  if (rootEl !== rootEl.ownerDocument.scrollingElement) {
    const rootRect = rootEl.getBoundingClientRect()
    // Rects include transforms, scroll offsets don't
    scale = rootEl.offsetHeight ? rootRect.height / rootEl.offsetHeight : 1
    distance = (elRect.top - rootRect.top) / scale - rootEl.clientTop
  }

  const padding = getLength(getComputedStyle(rootEl).scrollPaddingTop, rootEl.clientHeight)
  const margin = getNumericStyle(getComputedStyle(el).scrollMarginTop)
  const space = rootEl.clientHeight - elRect.height / scale
  const offset = block === "center" ? space / 2 : block === "end" ? space : padding + margin

  const maxScroll = rootEl.scrollHeight - rootEl.clientHeight
  return Math.min(Math.max(rootEl.scrollTop + distance - offset, 0), maxScroll)
}

export function scrollToElement(el: HTMLElement | null | undefined, options?: ScrollToElementOptions): boolean {
  const { rootEl, behavior } = options || {}
  if (!el || !rootEl || !contains(rootEl, el)) return false
  rootEl.scrollTo({
    top: getScrollTopToElement(el, rootEl),
    ...(behavior && { behavior: getBehavior(rootEl, behavior) }),
  })
  return true
}

/** The scroll position of `rootEl` that shows `el` with `nearest` alignment, or `null` if it's already visible */
function getNearestScrollOffset(
  el: HTMLElement | null | undefined,
  rootEl: HTMLElement | null | undefined,
): { top: number; left: number } | null {
  if (!el || !rootEl || !contains(rootEl, el)) return null

  const win = getWindow(rootEl)
  const rootRect = rootEl.getBoundingClientRect()
  const elRect = el.getBoundingClientRect()
  const rootStyle = win.getComputedStyle(rootEl)
  const elStyle = win.getComputedStyle(el)

  // work in rootEl's layout pixels, since rects include transforms but scroll offsets don't
  const scaleX = rootEl.offsetWidth ? rootRect.width / rootEl.offsetWidth : 1
  const scaleY = rootEl.offsetHeight ? rootRect.height / rootEl.offsetHeight : 1
  const { clientTop, clientLeft, clientWidth, clientHeight } = rootEl

  const deltaY = alignNearest(
    clientTop + getLength(rootStyle.scrollPaddingTop, clientHeight),
    clientTop + clientHeight - getLength(rootStyle.scrollPaddingBottom, clientHeight),
    (elRect.top - rootRect.top) / scaleY - getNumericStyle(elStyle.scrollMarginTop),
    (elRect.bottom - rootRect.top) / scaleY + getNumericStyle(elStyle.scrollMarginBottom),
  )
  const deltaX = alignNearest(
    clientLeft + getLength(rootStyle.scrollPaddingLeft, clientWidth),
    clientLeft + clientWidth - getLength(rootStyle.scrollPaddingRight, clientWidth),
    (elRect.left - rootRect.left) / scaleX - getNumericStyle(elStyle.scrollMarginLeft),
    (elRect.right - rootRect.left) / scaleX + getNumericStyle(elStyle.scrollMarginRight),
  )

  if (deltaX === 0 && deltaY === 0) return null
  return { top: rootEl.scrollTop + deltaY, left: rootEl.scrollLeft + deltaX }
}

/** Like `scrollIntoView({ block: "nearest", inline: "nearest" })`, but only scrolls `rootEl` */
export function scrollToNearest(el: HTMLElement | null | undefined, options?: ScrollToElementOptions): boolean {
  const { rootEl } = options || {}
  const offset = getNearestScrollOffset(el, rootEl)
  if (!rootEl || !offset) return false

  const behavior = options?.behavior
  rootEl.scrollTo({ ...offset, ...(behavior && { behavior: getBehavior(rootEl, behavior) }) })
  return true
}

function alignNearest(viewStart: number, viewEnd: number, start: number, end: number): number {
  if (start < viewStart && end > viewEnd) return 0
  const isLarger = end - start > viewEnd - viewStart
  if (start < viewStart) return isLarger ? end - viewEnd : start - viewStart
  if (end > viewEnd) return isLarger ? start - viewStart : end - viewEnd
  return 0
}

// smooth scrolling is motion; skip it for people who asked for less
const getBehavior = (el: HTMLElement, behavior: ScrollBehavior): ScrollBehavior =>
  behavior === "smooth" && prefersReducedMotion(getWindow(el)) ? "instant" : behavior

const getNumericStyle = (value: string) => {
  const numericValue = Number.parseFloat(value)
  return Number.isNaN(numericValue) ? 0 : numericValue
}

const getLength = (value: string, basis: number) => {
  const numericValue = getNumericStyle(value)
  return value.trim().endsWith("%") ? (numericValue * basis) / 100 : numericValue
}
