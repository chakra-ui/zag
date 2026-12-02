import { getComputedStyle } from "../computed-style"
import { globalStore } from "../global-store"
import { getWindow } from "../node"
import { createSharedMutationObserver } from "../observe"
import { isIos } from "../platform"
import { isOverflowElement } from "../scroll/overflow"
import { setStyle, setStyleProperty } from "../set"
import { preventTouchScroll } from "./touch-scroll"

const LOCK_ATTR = "data-scroll-lock"
const LOCKED_OVERFLOW = /hidden|clip/

interface LockState {
  count: number
  cleanup: VoidFunction
}

const lockMap = globalStore("scroll-lock@1", () => new WeakMap<Document, LockState>())

const attributeObserver = /* @__PURE__ */ createSharedMutationObserver({ attributes: true })

// <html> scrolls the page when it clips, otherwise <body>'s overflow propagates to the viewport
function getViewportScroller(doc: Document): HTMLElement {
  const { documentElement, body } = doc
  return isOverflowElement(documentElement) ? documentElement : body
}

function isPageLocked(doc: Document): boolean {
  return LOCKED_OVERFLOW.test(getComputedStyle(getViewportScroller(doc)).overflowY)
}

function hasStableGutter(el: HTMLElement): boolean {
  return getComputedStyle(el).scrollbarGutter?.startsWith("stable") === true
}

// RTL documents put the scrollbar on the left in some browsers
function getScrollbarSide(html: HTMLElement): "Left" | "Right" {
  const left = Math.round(html.getBoundingClientRect().left) + html.scrollLeft
  return left ? "Left" : "Right"
}

function lockStyles(doc: Document): VoidFunction {
  const win = getWindow(doc)
  const { documentElement: html, body } = doc
  const scroller = getViewportScroller(doc)

  const width = html.offsetWidth
  const scrollbarWidth = Math.max(0, win.innerWidth - html.clientWidth)
  const needsGutter = scrollbarWidth > 0 && !hasStableGutter(html) && !hasStableGutter(body)
  const side = needsGutter ? getScrollbarSide(html) : "Right"
  const padding = needsGutter ? parseFloat(getComputedStyle(scroller)[`padding${side}`]) || 0 : 0

  const cleanups: VoidFunction[] = [
    // longhands, so an inline `overflow-y` survives restore
    setStyle(scroller, { overflowX: "hidden", overflowY: "hidden" }),
    setStyle(html, { overscrollBehaviorY: "none" }),
  ]

  let shift = 0

  if (needsGutter) {
    const restoreGutter = setStyle(html, { scrollbarGutter: "stable" })
    // the root's clientWidth counts its own gutter, so measure the layout box
    if (html.offsetWidth === width) {
      cleanups.push(restoreGutter)
    } else {
      restoreGutter()
      cleanups.push(
        setStyle(scroller, {
          [`padding${side}`]: `${padding + scrollbarWidth}px`,
        }),
      )
      shift = scrollbarWidth
    }
  }

  cleanups.push(setStyleProperty(html, "--scrollbar-width", `${shift}px`))

  return () => {
    for (let i = cleanups.length - 1; i >= 0; i--) cleanups[i]()
  }
}

function applyLock(doc: Document): VoidFunction {
  const { documentElement: html, body } = doc
  let cleanupStyles: VoidFunction | undefined
  let stopObserving: VoidFunction[] = []

  // Someone else's lock: snapshotting it would restore it after ours, so wait for it to clear
  if (isPageLocked(doc)) {
    const onChange = () => {
      if (isPageLocked(doc)) return
      stopObserving.forEach((stop) => stop())
      stopObserving = []
      cleanupStyles = lockStyles(doc)
    }
    stopObserving = [attributeObserver.observe(html, onChange), attributeObserver.observe(body, onChange)]
  } else {
    cleanupStyles = lockStyles(doc)
  }

  // the iOS keyboard can move the page while locked
  const ios = isIos()
  const cleanupTouch = ios ? preventTouchScroll(doc) : undefined
  const win = getWindow(doc)
  const { scrollX, scrollY } = win

  body.setAttribute(LOCK_ATTR, "")

  return () => {
    stopObserving.forEach((stop) => stop())
    cleanupStyles?.()
    cleanupTouch?.()
    body.removeAttribute(LOCK_ATTR)
    if (ios && (win.scrollX !== scrollX || win.scrollY !== scrollY)) {
      win.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" })
    }
  }
}

/** Locks page scroll without shifting layout. Ref-counted per document; returns the release */
export function lockScroll(_document?: Document): VoidFunction {
  const doc = _document ?? document

  let state = lockMap.get(doc)
  if (!state) {
    state = { count: 0, cleanup: applyLock(doc) }
    lockMap.set(doc, state)
  }
  state.count++

  const lockState = state
  let released = false
  return () => {
    if (released) return
    released = true
    lockState.count--
    if (lockState.count === 0) {
      lockState.cleanup()
      lockMap.delete(doc)
    }
  }
}
