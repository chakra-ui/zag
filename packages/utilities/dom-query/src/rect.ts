import { createRect, type Rect } from "@zag-js/utils/geometry"
import { getComputedStyle } from "./style"

export function getElementRect(el: HTMLElement, opts: ElementRectOptions = {}): Rect {
  return createRect(getClientRect(el, opts))
}

export type ElementRectOptions = {
  /**
   * Leaves the element's scrollbars out of its size
   */
  excludeScrollbar?: boolean | undefined
  /**
   * Leaves the element's borders out of its size and position
   */
  excludeBorders?: boolean | undefined
}

function getClientRect(el: HTMLElement, opts: ElementRectOptions = {}) {
  const { excludeScrollbar = false, excludeBorders = false } = opts

  const { x, y, width, height } = el.getBoundingClientRect()
  const r = { x, y, width, height }

  const style = getComputedStyle(el)

  const { borderLeftWidth, borderTopWidth, borderRightWidth, borderBottomWidth } = style

  const borderXWidth = sum(borderLeftWidth, borderRightWidth)
  const borderYWidth = sum(borderTopWidth, borderBottomWidth)

  if (excludeBorders) {
    r.width -= borderXWidth
    r.height -= borderYWidth
    r.x += px(borderLeftWidth)
    r.y += px(borderTopWidth)
  }

  if (excludeScrollbar) {
    const scrollbarWidth = el.offsetWidth - el.clientWidth - borderXWidth
    const scrollbarHeight = el.offsetHeight - el.clientHeight - borderYWidth
    r.width -= scrollbarWidth
    r.height -= scrollbarHeight
  }

  return r
}

const px = (v: string) => parseFloat(v.replace("px", ""))

const sum = (...vals: string[]) => vals.reduce((sum, v) => sum + (v ? px(v) : 0), 0)

export type WindowRectOptions = {
  /**
   * Leaves the page's scrollbars out of the size
   */
  excludeScrollbar?: boolean | undefined
}

/**
 * The window's visible area as a rect
 */
export function getWindowRect(win: Window, opts: WindowRectOptions = {}): Rect {
  return createRect(getViewportRect(win, opts))
}

/**
 * The window's visible area, using the visual viewport where there is one
 */
export function getViewportRect(win: Window, opts: WindowRectOptions) {
  const { excludeScrollbar = false } = opts
  const { innerWidth, innerHeight, document: doc, visualViewport } = win
  const width = visualViewport?.width || innerWidth
  const height = visualViewport?.height || innerHeight
  const rect = { x: 0, y: 0, width, height }
  if (excludeScrollbar) {
    const scrollbarWidth = innerWidth - doc.documentElement.clientWidth
    const scrollbarHeight = innerHeight - doc.documentElement.clientHeight
    rect.width -= scrollbarWidth
    rect.height -= scrollbarHeight
  }
  return rect
}
