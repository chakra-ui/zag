import type { Scope } from "@zag-js/core"
import { addDomEvent, contains, getComputedStyle, getDocument, getScale, getWindow, isWebKit } from "@zag-js/dom-query"
import { getPlacement, type Placement, type PositioningOptions } from "@zag-js/popper"
import type { Point } from "@zag-js/types"
import { noop } from "@zag-js/utils/functions"
import { clampValue, toPx } from "@zag-js/utils/number"
import * as dom from "./select.dom"

/* -----------------------------------------------------------------------------
 * Constants
 * -----------------------------------------------------------------------------*/

const SCROLL_EDGE_TOLERANCE_PX = 1
const SCROLL_GROWTH_TOLERANCE_PX = 1
const TRANSFORM_ORIGIN_VAR = "--transform-origin"

const POSITIONER_STYLE_KEYS = [
  "position",
  "left",
  "top",
  "bottom",
  "height",
  "maxHeight",
  "marginTop",
  "marginBottom",
] as const
const CONTENT_STYLE_KEYS = ["height", "maxHeight"] as const

type PositionerStyleKey = (typeof POSITIONER_STYLE_KEYS)[number]
type ContentStyleKey = (typeof CONTENT_STYLE_KEYS)[number]

const EMPTY_RESULT: AlignItemWithTriggerReturn = {
  cleanup: noop,
  transformOrigin: "50% 50%",
  styles: {},
}

/* -----------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------*/

type FallbackReason = "viewport-edge" | "min-height" | "pinch-zoom" | "missing-element"

type ScaledRect = ReturnType<typeof getScaledRect>
type RectInPositioner = ReturnType<typeof getRectInPositioner>

interface AlignItemWithTriggerOptions {
  triggerEl: HTMLElement | null | undefined
  positionerEl: HTMLElement | null | undefined
  contentEl: HTMLElement | null | undefined
  scrollerEl?: HTMLElement | null | undefined
  valueTextEl?: HTMLElement | null | undefined
  selectedItemTextEl?: HTMLElement | null | undefined
  padding?: { top?: number; bottom?: number; left?: number; right?: number } | undefined
  minHeight?: number | undefined
  triggerCollisionThreshold?: number | undefined
  dir?: "ltr" | "rtl" | undefined
  onFallback?: ((reason: FallbackReason) => void) | undefined
}

interface AlignItemWithTriggerReturn {
  cleanup: () => void
  transformOrigin: string
  styles: Record<string, string>
}

interface TrackAlignItemOptions {
  /** Floating-ui positioning options used when alignment falls back to standard placement. */
  positioning: PositioningOptions
  /** Called when placement changes (fallback mode only). */
  onPlacementChange?: ((placement: Placement) => void) | undefined
  /** Called after each successful alignment pass, with the styles the alignment resolved to. */
  onAligned?: ((styles: Record<string, string>) => void) | undefined

  dir?: "ltr" | "rtl" | undefined
  minHeight?: number | undefined
  triggerCollisionThreshold?: number | undefined
  padding?: AlignItemWithTriggerOptions["padding"] | undefined

  /** Defer the first alignment pass to the next animation frame. Default: true */
  defer?: boolean | undefined
  /** Re-align on window scroll and resize. Default: true */
  listeners?: boolean | undefined

  /** Called once when alignment yields to normal positioning (informational). */
  onFallback?: ((reason: FallbackReason) => void) | undefined
}

/* -----------------------------------------------------------------------------
 * Helpers
 * -----------------------------------------------------------------------------*/

/** Snapshot inline styles for the given keys. Returns a restore function. */
function captureStyles<K extends string>(el: HTMLElement, keys: readonly K[]) {
  const prev: Record<string, string> = {}
  for (const key of keys) prev[key] = el.style[key as any]
  return () => {
    for (const key of keys) el.style[key as any] = prev[key]
    if (el.style.length === 0) el.removeAttribute("style")
  }
}

/** Bounding rect compensated for CSS scale transforms. */
function getScaledRect(el: HTMLElement, scale: Point) {
  const rect = el.getBoundingClientRect()
  return {
    x: rect.x / scale.x,
    y: rect.y / scale.y,
    width: rect.width / scale.x,
    height: rect.height / scale.y,
    top: rect.top / scale.y,
    left: rect.left / scale.x,
    right: rect.right / scale.x,
    bottom: rect.bottom / scale.y,
  }
}

/** Rect of `el` relative to the positioner, as laid out: an entrance transform on the content has no effect. */
function getRectInPositioner(el: HTMLElement, contentEl: HTMLElement) {
  const scale = getScale(contentEl)
  const rect = getScaledRect(el, scale)
  const contentRect = getScaledRect(contentEl, scale)
  const left = contentEl.offsetLeft + rect.left - contentRect.left
  const top = contentEl.offsetTop + rect.top - contentRect.top
  return { left, top, right: left + rect.width, height: rect.height }
}

/** Top of `el` within the scroller's content, independent of scroll position. */
function getOffsetInScroller(el: HTMLElement, scroller: HTMLElement, contentEl: HTMLElement) {
  return getRectInPositioner(el, contentEl).top - getRectInPositioner(scroller, contentEl).top + scroller.scrollTop
}

/* -----------------------------------------------------------------------------
 * alignItemWithTrigger — core positioning (batched reads/writes)
 * -----------------------------------------------------------------------------*/

function alignItemWithTrigger(options: AlignItemWithTriggerOptions): AlignItemWithTriggerReturn {
  const {
    triggerEl,
    positionerEl,
    contentEl,
    scrollerEl: providedScrollerEl,
    valueTextEl,
    selectedItemTextEl,
    padding,
    minHeight = 100,
    triggerCollisionThreshold = 20,
    dir = "ltr",
    onFallback,
  } = options

  if (!triggerEl || !positionerEl || !contentEl || !triggerEl.isConnected || !positionerEl.isConnected) {
    onFallback?.("missing-element")
    return EMPTY_RESULT
  }

  const scroller = providedScrollerEl ?? contentEl
  const doc = getDocument(triggerEl)
  const win = getWindow(triggerEl)

  // A max-height on the content would clamp every measurement below; the positioner's height governs instead
  const restoreContent = captureStyles<ContentStyleKey>(contentEl, CONTENT_STYLE_KEYS)
  contentEl.style.maxHeight = "none"

  // ---- PHASE 1: measure (all reads upfront, no writes) ----

  if ((win.visualViewport?.scale ?? 1) !== 1 && isWebKit()) {
    restoreContent()
    onFallback?.("pinch-zoom")
    return EMPTY_RESULT
  }

  const scale = getScale(triggerEl)
  const triggerRect = getScaledRect(triggerEl, scale)
  const positionerRect = getScaledRect(positionerEl, scale)

  // The scroller may be offset inside the positioner by margin/padding/border
  // on content/list. Vertical scroll math must be relative to scroller.
  const scrollerRect = getRectInPositioner(scroller, contentEl)
  // Margins (and borders and padding, with `content-box`) come on top of the content's height
  const contentHeightOffset = Math.max(0, positionerRect.height - parseFloat(getComputedStyle(contentEl).height))
  const scrollHeight = scroller.scrollHeight
  const naturalHeight = positionerRect.height - scroller.clientHeight + scrollHeight

  const marginTop = padding?.top ?? 10
  const marginBottom = padding?.bottom ?? 10
  const paddingLeft = padding?.left ?? 5
  const paddingRight = padding?.right ?? 5

  const viewportHeight = doc.documentElement.clientHeight - marginTop - marginBottom
  const viewportWidth = doc.documentElement.clientWidth
  const availableSpaceBeneathTrigger = viewportHeight - triggerRect.bottom + triggerRect.height

  let valueRect: ScaledRect | undefined
  let selectedTextRect: RectInPositioner | undefined
  // The list may already be scrolled to the selected item, so measure it in content coordinates
  let selectedOffset = 0

  if (valueTextEl && selectedItemTextEl && valueTextEl.isConnected && selectedItemTextEl.isConnected) {
    valueRect = getScaledRect(valueTextEl, scale)
    selectedTextRect = getRectInPositioner(selectedItemTextEl, contentEl)
    selectedOffset = getOffsetInScroller(selectedItemTextEl, scroller, contentEl)
  }

  // ---- PHASE 2: compute (pure math, no DOM access) ----

  let alignedLeft = dir === "rtl" ? triggerRect.right - positionerRect.width : triggerRect.left
  let verticalOffset = 0

  if (valueRect && selectedTextRect) {
    alignedLeft = dir === "rtl" ? valueRect.right - selectedTextRect.right : valueRect.left - selectedTextRect.left

    const valueCenterFromTriggerTop = valueRect.top - triggerRect.top + valueRect.height / 2
    const selectedCenterFromPositionerTop = scrollerRect.top + selectedOffset + selectedTextRect.height / 2
    verticalOffset = selectedCenterFromPositionerTop - valueCenterFromTriggerTop
  }

  const idealHeight = availableSpaceBeneathTrigger + verticalOffset + marginBottom
  let height = Math.min(viewportHeight, idealHeight)
  const scrollTopTarget = idealHeight - height
  const maxRight = viewportWidth - paddingRight

  const nearViewportEdge =
    triggerRect.top < triggerCollisionThreshold || triggerRect.bottom > viewportHeight - triggerCollisionThreshold

  if (nearViewportEdge) {
    restoreContent()
    onFallback?.("viewport-edge")
    return EMPTY_RESULT
  }

  const clampedLeft = clampValue(alignedLeft, paddingLeft, maxRight - positionerRect.width)

  let transformOrigin = "50% 50%"
  if (selectedTextRect) {
    const textCenterY = selectedTextRect.top + selectedTextRect.height / 2
    const originY = positionerRect.height > 0 ? (textCenterY / positionerRect.height) * 100 : 50
    transformOrigin = `50% ${clampValue(originY, 0, 100)}%`
  }

  // ---- PHASE 3: first write pass (size the positioner) ----

  const restorePositioner = captureStyles<PositionerStyleKey>(positionerEl, POSITIONER_STYLE_KEYS)
  positionerEl.style.setProperty("--reference-width", toPx(triggerRect.width)!)
  positionerEl.style.position = "fixed"
  positionerEl.style.left = toPx(clampedLeft)!
  positionerEl.style.height = toPx(height)!
  // `none`, not the invalid `auto`: the explicit height has to govern in align mode
  // rather than being clamped by a max-height from the consumer's CSS
  positionerEl.style.maxHeight = "none"
  positionerEl.style.marginTop = toPx(marginTop)!
  positionerEl.style.marginBottom = toPx(marginBottom)!
  contentEl.style.height = `calc(100% - ${toPx(contentHeightOffset)})`

  // ---- PHASE 4: read (single forced reflow for post-layout metrics) ----
  // CSS max-height on the content may clamp clientHeight below `height`.
  // We need the actual post-layout value to decide top- vs bottom-positioning.

  const actualMaxScrollTop = Math.max(0, scrollHeight - scroller.clientHeight)
  const isTopPositioned = scrollTopTarget >= actualMaxScrollTop - SCROLL_EDGE_TOLERANCE_PX

  if (isTopPositioned) {
    height = Math.min(viewportHeight, positionerRect.height) - (scrollTopTarget - actualMaxScrollTop)
  }

  if (Math.ceil(height) + SCROLL_EDGE_TOLERANCE_PX < Math.min(scrollHeight, minHeight)) {
    restoreContent()
    restorePositioner()
    onFallback?.("min-height")
    return EMPTY_RESULT
  }

  // ---- PHASE 5: final write pass (anchor + scroll) ----

  if (isTopPositioned) {
    positionerEl.style.top = toPx(Math.max(0, viewportHeight - idealHeight))!
    positionerEl.style.bottom = "auto"
    positionerEl.style.height = toPx(height)!
    // Pin to the end of the *resized* scroller. The original used the positioner height as a
    // stand-in for the scroller's, which is smaller once padding and the overlaid scroll
    // arrows are accounted for, leaving mid-list items short of the trigger.
    scroller.scrollTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
  } else {
    positionerEl.style.top = "auto"
    // `height` is the space beneath the trigger, which can far exceed the content it holds --
    // a nine item list can end up a viewport tall with the tail empty. Trim it to what the
    // content needs and raise the bottom edge by the same amount, so the popup shrinks
    // without moving the item that is aligned to the trigger.
    if (naturalHeight < height) {
      positionerEl.style.bottom = toPx(height - naturalHeight)!
      positionerEl.style.height = toPx(naturalHeight)!
    } else {
      positionerEl.style.bottom = "0px"
    }
    scroller.scrollTop = scrollTopTarget
    // The aligned width can re-wrap items above the selected one, so scroll by however far it moved
    if (selectedTextRect && selectedItemTextEl?.isConnected) {
      const drift = getOffsetInScroller(selectedItemTextEl, scroller, contentEl) - selectedOffset
      if (Math.abs(drift) >= 1) scroller.scrollTop += drift
    }
  }

  const styles: Record<string, string> = {}
  const resolved: [string, string][] = [
    ["--reference-width", toPx(triggerRect.width)!],
    ["position", positionerEl.style.position],
    ["left", positionerEl.style.left],
    ["top", positionerEl.style.top],
    ["bottom", positionerEl.style.bottom],
    ["height", positionerEl.style.height],
    ["maxHeight", positionerEl.style.maxHeight],
    ["marginTop", positionerEl.style.marginTop],
    ["marginBottom", positionerEl.style.marginBottom],
  ]
  // an empty value serializes to an invalid declaration in frameworks that stringify the style object
  for (const [key, value] of resolved) {
    if (value !== "" && value != null) styles[key] = value
  }

  return {
    transformOrigin,
    styles,
    cleanup() {
      restoreContent()
      restorePositioner()
    },
  }
}

/* -----------------------------------------------------------------------------
 * trackAlignItemWithTrigger — lifecycle wrapper
 * -----------------------------------------------------------------------------*/

export interface TrackAlignItemReturn {
  cleanup: VoidFunction
  /** Re-run alignment (e.g., after collection changes). No-op if in fallback mode. */
  realign: VoidFunction
  /** Grow the popup to absorb scroll distance. Call from auto-scroll tick. */
  autoGrow: VoidFunction
}

export function trackAlignItemWithTrigger(scope: Scope, options: TrackAlignItemOptions): TrackAlignItemReturn {
  const { defer = true, listeners = true, onFallback, onPlacementChange, onAligned } = options

  let currentCleanup: VoidFunction | undefined
  let fallbackCleanup: VoidFunction | undefined
  let disposed = false
  let fellBack = false
  let reachedMaxHeight = false
  let pendingFrame: number | null = null
  let scheduleHandle: number | null = null

  const win = scope.getWin()

  const clearTransformOrigin = () => {
    dom.getContentEl(scope)?.style.removeProperty(TRANSFORM_ORIGIN_VAR)
  }

  // --- Growth handler ---
  // On scroll, grow the positioner to absorb scroll distance instead of
  // moving content. Stops once viewport-max is reached.

  const autoGrow = () => {
    if (disposed || fellBack || reachedMaxHeight) return

    const positionerEl = dom.getPositionerEl(scope)
    const contentEl = dom.getContentEl(scope)
    const listEl = dom.getScrollEl(scope)
    if (!positionerEl || !contentEl || !listEl) return

    const isTopPositioned = positionerEl.style.top === "0px"
    const isBottomPositioned = positionerEl.style.bottom === "0px"
    if (!isTopPositioned && !isBottomPositioned) return

    const scroller = listEl
    const scale = getScale(positionerEl)
    const currentHeight = positionerEl.getBoundingClientRect().height / scale.y

    const positionerStyles = getComputedStyle(positionerEl)
    const marginTop = parseFloat(positionerStyles.marginTop) || 0
    const marginBottom = parseFloat(positionerStyles.marginBottom) || 0
    const viewportMax = win.document.documentElement.clientHeight - marginTop - marginBottom
    // The popup's height can be capped on the list or on the content, depending on where the
    // consumer puts it. Growing past the tighter of the two leaves a tall empty popup wrapped
    // around a list that is still scrolling, so honour whichever constrains it.
    const readMaxHeight = (el: HTMLElement) => {
      const value = parseFloat(getComputedStyle(el).maxHeight)
      return Number.isFinite(value) && value > 0 ? value : Number.POSITIVE_INFINITY
    }
    const maxAvailableHeight = Math.min(viewportMax, readMaxHeight(scroller), readMaxHeight(contentEl))

    const scrollTop = scroller.scrollTop
    const maxScrollTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
    const diff = isTopPositioned ? maxScrollTop - scrollTop : scrollTop

    if (diff <= SCROLL_GROWTH_TOLERANCE_PX) return

    const nextHeight = Math.min(currentHeight + diff, maxAvailableHeight)
    if (nextHeight - currentHeight <= SCROLL_GROWTH_TOLERANCE_PX) return

    positionerEl.style.height = toPx(nextHeight)!

    // Rebalance scrollTop so visible content doesn't jump
    if (isBottomPositioned) {
      scroller.scrollTop = 0
    } else {
      scroller.scrollTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight)
    }

    if (nextHeight >= maxAvailableHeight - SCROLL_GROWTH_TOLERANCE_PX) {
      reachedMaxHeight = true
    }
  }

  // --- Fallback ---

  const runFallbackPlacement = () => {
    fallbackCleanup?.()
    fallbackCleanup = getPlacement(
      () => dom.getTriggerEl(scope),
      () => dom.getPositionerEl(scope),
      {
        defer: true,
        ...options.positioning,
        onComplete(data) {
          onPlacementChange?.(data.placement)
        },
      },
    )
  }

  // --- Align ---

  const runAlign = () => {
    if (disposed || fellBack) return
    currentCleanup?.()
    currentCleanup = undefined
    reachedMaxHeight = false

    const result = alignItemWithTrigger({
      triggerEl: dom.getTriggerEl(scope),
      positionerEl: dom.getPositionerEl(scope),
      contentEl: dom.getContentEl(scope),
      scrollerEl: dom.getScrollEl(scope),
      valueTextEl: dom.getValueTextEl(scope),
      selectedItemTextEl: dom.getSelectedItemTextEl(scope),
      dir: options.dir,
      minHeight: options.minHeight,
      triggerCollisionThreshold: options.triggerCollisionThreshold,
      padding: options.padding,
      onFallback(reason) {
        fellBack = true
        clearTransformOrigin()
        detachListeners()
        onFallback?.(reason)
        if (!disposed) runFallbackPlacement()
      },
    })

    if (disposed) {
      result.cleanup()
      return
    }
    if (fellBack) return

    currentCleanup = result.cleanup
    dom.getContentEl(scope)?.style.setProperty(TRANSFORM_ORIGIN_VAR, result.transformOrigin)
    onAligned?.(result.styles)
  }

  // --- Scroll/resize re-alignment ---

  const scheduleAlign = () => {
    if (disposed || fellBack || pendingFrame != null) return
    pendingFrame = win.requestAnimationFrame(() => {
      pendingFrame = null
      runAlign()
    })
  }

  const onScroll = (event: Event) => {
    if (contains(dom.getContentEl(scope), event.target as Element)) return
    scheduleAlign()
  }

  let removeListeners: VoidFunction[] = []

  const attachListeners = () => {
    if (!listeners || removeListeners.length) return
    removeListeners = [
      addDomEvent(win, "scroll", onScroll, { capture: true, passive: true }),
      addDomEvent(win, "resize", scheduleAlign),
    ]
  }

  const detachListeners = () => {
    removeListeners.forEach((fn) => fn())
    removeListeners = []
  }

  // --- Boot ---

  const boot = () => {
    if (disposed) return
    runAlign()
    if (!fellBack) attachListeners()
  }

  if (defer) {
    scheduleHandle = win.requestAnimationFrame(() => {
      scheduleHandle = null
      boot()
    })
  } else {
    boot()
  }

  // --- Return ---

  return {
    realign: scheduleAlign,
    autoGrow,
    cleanup() {
      disposed = true
      if (scheduleHandle != null) win.cancelAnimationFrame(scheduleHandle)
      if (pendingFrame != null) win.cancelAnimationFrame(pendingFrame)
      detachListeners()
      currentCleanup?.()
      fallbackCleanup?.()
      clearTransformOrigin()
    },
  }
}
