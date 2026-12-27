import { createMachine } from "@zag-js/core"
import { addDomEvent, contains, getEventTarget, setStyleProperty, Timeout } from "@zag-js/dom-query"
import { trackDrag } from "@zag-js/dom-query/drag"
import { createSharedIntersectionObserver, resizeObserverContentBox } from "@zag-js/dom-query/observe"
import type { Size } from "@zag-js/types"
import { isEqual } from "@zag-js/utils/object"
import { ensureProps } from "@zag-js/utils/guard"
import { clampValue } from "@zag-js/utils/number"
import * as dom from "./scroll-area.dom"
import type { ScrollAreaSchema, ScrollbarHiddenState, ScrollRecord } from "./scroll-area.types"
import { getScrollOffset } from "./utils/scroll-offset"
import { getScrollSides } from "./utils/scroll-sides"
import { markUserScroll, resetUserScroll } from "./utils/user-scroll"

const viewportObserver = /* @__PURE__ */ createSharedIntersectionObserver()

const MIN_THUMB_SIZE = 16
const SCROLL_TIMEOUT = 500

export const machine = createMachine<ScrollAreaSchema>({
  props({ props }) {
    ensureProps(props, ["id"])
    return {
      orientation: "both",
      ...props,
    }
  },

  context({ bindable }) {
    return {
      scrollingX: bindable<boolean>(() => ({ defaultValue: false })),
      scrollingY: bindable<boolean>(() => ({ defaultValue: false })),
      hovering: bindable<boolean>(() => ({ defaultValue: false })),
      dragging: bindable<boolean>(() => ({ defaultValue: false })),
      atSides: bindable<ScrollRecord<boolean>>(() => ({
        defaultValue: { top: true, right: false, bottom: false, left: true },
      })),
      cornerSize: bindable<Size>(() => ({
        defaultValue: { width: 0, height: 0 },
      })),
      thumbSize: bindable<Size>(() => ({
        defaultValue: { width: 0, height: 0 },
      })),
      hiddenState: bindable<ScrollbarHiddenState>(() => ({
        defaultValue: {
          scrollbarYHidden: true,
          scrollbarXHidden: true,
          cornerHidden: true,
        },
        hash(a) {
          return `Y:${a.scrollbarYHidden} X:${a.scrollbarXHidden} C:${a.cornerHidden}`
        },
      })),
    }
  },

  refs() {
    return {
      orientation: "vertical",
      scrollPosition: { x: 0, y: 0 },
      scrollYTimeout: Timeout.create(),
      scrollXTimeout: Timeout.create(),
      scrollEndTimeout: Timeout.create(),
      startX: 0,
      startY: 0,
      startScrollTop: 0,
      startScrollLeft: 0,
      programmaticScroll: true,
      touchModality: false,
      scrollSnapType: "",
    }
  },

  initialState() {
    return "idle"
  },

  watch({ track, prop, context, send }) {
    track(
      [
        () => prop("dir"),
        () => prop("orientation"),
        () => JSON.stringify(prop("edgeThreshold")),
        () => context.hash("hiddenState"),
      ],
      () => {
        send({ type: "THUMB.MEASURE" })
      },
    )
  },

  effects: ["trackContentResize", "trackViewportVisibility", "trackWheelEvent"],

  entry: ["checkHovering", "setThumbSize"],

  exit: ["clearTimeouts"],

  on: {
    "THUMB.MEASURE": {
      actions: ["setThumbSize"],
    },
    "VIEWPORT.SCROLL": {
      actions: ["setThumbSize", "setScrolling", "setProgrammaticScroll"],
    },
    "VIEWPORT.USER_SCROLL": {
      actions: ["setUserScroll"],
    },
    "ROOT.POINTER_ENTER": {
      actions: ["setTouchModality", "setHovering"],
    },
    "ROOT.POINTER_MOVE": {
      actions: ["setTouchModality", "setHovering"],
    },
    "ROOT.POINTER_DOWN": {
      actions: ["setTouchModality"],
    },
    "ROOT.POINTER_LEAVE": {
      actions: ["clearHovering"],
    },
  },

  states: {
    idle: {
      on: {
        "SCROLLBAR.POINTER_DOWN": {
          target: "dragging",
          actions: ["setUserScroll", "scrollToPointer", "startDragging"],
        },
        "THUMB.POINTER_DOWN": {
          target: "dragging",
          actions: ["setUserScroll", "startDragging"],
        },
      },
    },

    dragging: {
      effects: ["trackDrag"],
      on: {
        "THUMB.POINTER_MOVE": {
          actions: ["setDraggingScroll"],
        },
        "SCROLLBAR.POINTER_UP": {
          target: "idle",
          actions: ["stopDragging"],
        },
        "THUMB.POINTER_UP": {
          target: "idle",
          actions: ["clearScrolling", "stopDragging"],
        },
      },
    },
  },

  implementations: {
    actions: {
      setTouchModality({ refs, event }) {
        refs.set("touchModality", event.pointerType === "touch")
      },
      setHovering({ context, event }) {
        if (event.pointerType === "touch") return
        context.set("hovering", true)
      },
      setUserScroll({ refs }) {
        markUserScroll(refs)
      },
      clearHovering({ context }) {
        context.set("hovering", false)
      },
      setProgrammaticScroll({ refs }) {
        resetUserScroll(refs)
      },
      clearScrolling({ context, event }) {
        context.set(event.orientation === "vertical" ? "scrollingY" : "scrollingX", false)
      },
      setThumbSize({ context, scope, prop }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        const scrollableContentHeight = viewportEl.scrollHeight
        const scrollableContentWidth = viewportEl.scrollWidth
        if (scrollableContentHeight === 0 || scrollableContentWidth === 0) return

        const scrollbarYEl = dom.getScrollbarYEl(scope)
        const scrollbarXEl = dom.getScrollbarXEl(scope)

        const thumbYEl = dom.getThumbYEl(scope)
        const thumbXEl = dom.getThumbXEl(scope)

        const viewportHeight = viewportEl.clientHeight
        const viewportWidth = viewportEl.clientWidth
        const scrollTop = viewportEl.scrollTop
        const scrollLeft = viewportEl.scrollLeft

        const orientation = prop("orientation")
        const scrollbarYHidden = orientation === "horizontal" || viewportHeight >= scrollableContentHeight
        const scrollbarXHidden = orientation === "vertical" || viewportWidth >= scrollableContentWidth

        const ratioX = viewportWidth / scrollableContentWidth
        const ratioY = viewportHeight / scrollableContentHeight
        const nextWidth = scrollbarXHidden ? 0 : viewportWidth
        const nextHeight = scrollbarYHidden ? 0 : viewportHeight

        const scrollbarXOffset = getScrollOffset(scrollbarXEl, "padding", "x")
        const scrollbarYOffset = getScrollOffset(scrollbarYEl, "padding", "y")
        const thumbXOffset = getScrollOffset(thumbXEl, "margin", "x")
        const thumbYOffset = getScrollOffset(thumbYEl, "margin", "y")

        const idealNextWidth = nextWidth - scrollbarXOffset - thumbXOffset
        const idealNextHeight = nextHeight - scrollbarYOffset - thumbYOffset

        const maxNextWidth = scrollbarXEl ? Math.min(scrollbarXEl.offsetWidth, idealNextWidth) : idealNextWidth
        const maxNextHeight = scrollbarYEl ? Math.min(scrollbarYEl.offsetHeight, idealNextHeight) : idealNextHeight

        const clampedNextWidth = Math.max(MIN_THUMB_SIZE, maxNextWidth * ratioX)
        const clampedNextHeight = Math.max(MIN_THUMB_SIZE, maxNextHeight * ratioY)

        context.set("thumbSize", (prevSize) => {
          if (prevSize.height === clampedNextHeight && prevSize.width === clampedNextWidth) {
            return prevSize
          }
          return {
            width: clampedNextWidth,
            height: clampedNextHeight,
          }
        })

        if (scrollbarYEl && thumbYEl) {
          const maxThumbOffsetY = scrollbarYEl.offsetHeight - clampedNextHeight - scrollbarYOffset - thumbYOffset
          const scrollRatioY = scrollTop / (scrollableContentHeight - viewportHeight)

          // In Safari, don't allow it to go negative or too far as `scrollTop` considers the rubber
          // band effect.
          const thumbOffsetY = Math.min(maxThumbOffsetY, Math.max(0, scrollRatioY * maxThumbOffsetY))

          thumbYEl.style.transform = `translate3d(0,${thumbOffsetY}px,0)`
        }

        // Handle X (horizontal) scroll
        if (scrollbarXEl && thumbXEl) {
          const maxThumbOffsetX = scrollbarXEl.offsetWidth - clampedNextWidth - scrollbarXOffset - thumbXOffset
          const scrollRatioX = scrollLeft / (scrollableContentWidth - viewportWidth)

          // In Safari, don't allow it to go negative or too far as `scrollLeft` considers the rubber
          // band effect.
          const thumbOffsetX =
            prop("dir") === "rtl"
              ? clampValue(scrollRatioX * maxThumbOffsetX, -maxThumbOffsetX, 0)
              : clampValue(scrollRatioX * maxThumbOffsetX, 0, maxThumbOffsetX)

          thumbXEl.style.transform = `translate3d(${thumbOffsetX}px,0,0)`
        }

        const cornerEl = dom.getCornerEl(scope)
        if (cornerEl) {
          if (scrollbarXHidden || scrollbarYHidden) {
            context.set("cornerSize", { width: 0, height: 0 })
          } else if (!scrollbarXHidden && !scrollbarYHidden) {
            const width = scrollbarYEl?.offsetWidth || 0
            const height = scrollbarXEl?.offsetHeight || 0
            context.set("cornerSize", { width, height })
          }
        }

        context.set("hiddenState", (prevState) => {
          const cornerHidden = scrollbarYHidden || scrollbarXHidden

          if (
            prevState.scrollbarYHidden === scrollbarYHidden &&
            prevState.scrollbarXHidden === scrollbarXHidden &&
            prevState.cornerHidden === cornerHidden
          ) {
            return prevState
          }

          return {
            scrollbarYHidden,
            scrollbarXHidden,
            cornerHidden,
          }
        })

        context.set("atSides", (prev) => {
          const next = getScrollSides(viewportEl, prop("dir"), prop("edgeThreshold"))
          if (isEqual(prev, next)) return prev
          return next
        })

        // Set overflow CSS variables on the viewport element
        const maxScrollTop = Math.max(0, scrollableContentHeight - viewportHeight)
        const maxScrollLeft = Math.max(0, scrollableContentWidth - viewportWidth)

        let scrollLeftFromStart = 0
        let scrollLeftFromEnd = 0
        if (!scrollbarXHidden) {
          if (prop("dir") === "rtl") {
            scrollLeftFromStart = clampValue(-scrollLeft, 0, maxScrollLeft)
          } else {
            scrollLeftFromStart = clampValue(scrollLeft, 0, maxScrollLeft)
          }
          scrollLeftFromEnd = maxScrollLeft - scrollLeftFromStart
        }

        const scrollTopFromStart = !scrollbarYHidden ? clampValue(scrollTop, 0, maxScrollTop) : 0
        const scrollTopFromEnd = !scrollbarYHidden ? maxScrollTop - scrollTopFromStart : 0

        setStyleProperty(viewportEl, "--scroll-area-overflow-x-start", `${scrollLeftFromStart}px`)
        setStyleProperty(viewportEl, "--scroll-area-overflow-x-end", `${scrollLeftFromEnd}px`)
        setStyleProperty(viewportEl, "--scroll-area-overflow-y-start", `${scrollTopFromStart}px`)
        setStyleProperty(viewportEl, "--scroll-area-overflow-y-end", `${scrollTopFromEnd}px`)
      },

      checkHovering({ scope, context }) {
        const viewportEl = dom.getViewportEl(scope)
        if (viewportEl?.matches(":hover")) {
          context.set("hovering", true)
        }
      },

      setScrolling({ event, refs, context, prop }) {
        const scrollPosition = {
          x: event.target.scrollLeft,
          y: event.target.scrollTop,
        }
        const scrollPositionRef = refs.get("scrollPosition")

        const offsetX = scrollPosition.x - scrollPositionRef.x
        const offsetY = scrollPosition.y - scrollPositionRef.y

        refs.set("scrollPosition", scrollPosition)

        context.set("atSides", (prev) => {
          const next = getScrollSides(event.target, prop("dir"), prop("edgeThreshold"))
          if (isEqual(prev, next)) return prev
          return next
        })

        if (refs.get("programmaticScroll") && !refs.get("touchModality")) return

        if (offsetY !== 0) {
          context.set("scrollingY", true)
          refs.get("scrollYTimeout").start(SCROLL_TIMEOUT, () => {
            context.set("scrollingY", false)
          })
        }

        if (offsetX !== 0) {
          context.set("scrollingX", true)
          refs.get("scrollXTimeout").start(SCROLL_TIMEOUT, () => {
            context.set("scrollingX", false)
          })
        }
      },

      scrollToPointer({ event, scope, prop }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        const thumbYRef = dom.getThumbYEl(scope)
        const scrollbarYRef = dom.getScrollbarYEl(scope)
        const thumbXRef = dom.getThumbXEl(scope)
        const scrollbarXRef = dom.getScrollbarXEl(scope)

        const client = event.point

        // Handle Y-axis (vertical) scroll
        if (thumbYRef && scrollbarYRef && event.orientation === "vertical") {
          const thumbYOffset = getScrollOffset(thumbYRef, "margin", "y")
          const scrollbarYOffset = getScrollOffset(scrollbarYRef, "padding", "y")
          const thumbHeight = thumbYRef.offsetHeight
          const trackRectY = scrollbarYRef.getBoundingClientRect()
          const clickY = client.y - trackRectY.top - thumbHeight / 2 - scrollbarYOffset + thumbYOffset / 2

          const scrollableContentHeight = viewportEl.scrollHeight
          const viewportHeight = viewportEl.clientHeight

          const maxThumbOffsetY = scrollbarYRef.offsetHeight - thumbHeight - scrollbarYOffset - thumbYOffset
          const scrollRatioY = maxThumbOffsetY > 0 ? clickY / maxThumbOffsetY : 0
          const newScrollTop = scrollRatioY * (scrollableContentHeight - viewportHeight)

          viewportEl.scrollTop = newScrollTop
        }

        if (thumbXRef && scrollbarXRef && event.orientation === "horizontal") {
          const thumbXOffset = getScrollOffset(thumbXRef, "margin", "x")
          const scrollbarXOffset = getScrollOffset(scrollbarXRef, "padding", "x")
          const thumbWidth = thumbXRef.offsetWidth
          const trackRectX = scrollbarXRef.getBoundingClientRect()
          const clickX = client.x - trackRectX.left - thumbWidth / 2 - scrollbarXOffset + thumbXOffset / 2

          const scrollableContentWidth = viewportEl.scrollWidth
          const viewportWidth = viewportEl.clientWidth

          const maxThumbOffsetX = scrollbarXRef.offsetWidth - thumbWidth - scrollbarXOffset - thumbXOffset
          const scrollRatioX = maxThumbOffsetX > 0 ? clickX / maxThumbOffsetX : 0

          let newScrollLeft: number
          if (prop("dir") === "rtl") {
            // In RTL, invert the scroll direction
            newScrollLeft = (1 - scrollRatioX) * (scrollableContentWidth - viewportWidth)
            // Adjust for browsers that use negative scrollLeft in RTL
            if (viewportEl.scrollLeft <= 0) {
              newScrollLeft = -newScrollLeft
            }
          } else {
            newScrollLeft = scrollRatioX * (scrollableContentWidth - viewportWidth)
          }

          viewportEl.scrollLeft = newScrollLeft
        }
      },

      startDragging({ event, refs, scope }) {
        refs.set("startX", event.point.x)
        refs.set("startY", event.point.y)
        refs.set("orientation", event.orientation)

        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        refs.set("startScrollTop", viewportEl.scrollTop)
        refs.set("startScrollLeft", viewportEl.scrollLeft)

        refs.set("scrollSnapType", viewportEl.style.scrollSnapType)
        viewportEl.style.scrollSnapType = "none"
      },

      setDraggingScroll({ event, refs, scope, context }) {
        const startY = refs.get("startY")
        const startX = refs.get("startX")
        const startScrollTop = refs.get("startScrollTop")
        const startScrollLeft = refs.get("startScrollLeft")

        const client = event.point

        const deltaY = client.y - startY
        const deltaX = client.x - startX

        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        const scrollableContentHeight = viewportEl.scrollHeight
        const viewportHeight = viewportEl.clientHeight

        const scrollableContentWidth = viewportEl.scrollWidth
        const viewportWidth = viewportEl.clientWidth

        const orientation = refs.get("orientation")

        const thumbYEl = dom.getThumbYEl(scope)
        const scrollbarYEl = dom.getScrollbarYEl(scope)

        if (thumbYEl && scrollbarYEl && orientation === "vertical") {
          const scrollbarYOffset = getScrollOffset(scrollbarYEl, "padding", "y")
          const thumbYOffset = getScrollOffset(thumbYEl, "margin", "y")
          const thumbHeight = thumbYEl.offsetHeight
          const maxThumbOffsetY = scrollbarYEl.offsetHeight - thumbHeight - scrollbarYOffset - thumbYOffset
          const scrollRatioY = maxThumbOffsetY > 0 ? deltaY / maxThumbOffsetY : 0
          viewportEl.scrollTop = startScrollTop + scrollRatioY * (scrollableContentHeight - viewportHeight)
          context.set("scrollingY", true)
          refs.get("scrollYTimeout").start(SCROLL_TIMEOUT, () => {
            context.set("scrollingY", false)
          })
        }
        const thumbXEl = dom.getThumbXEl(scope)
        const scrollbarXEl = dom.getScrollbarXEl(scope)
        if (thumbXEl && scrollbarXEl && orientation === "horizontal") {
          const scrollbarXOffset = getScrollOffset(scrollbarXEl, "padding", "x")
          const thumbXOffset = getScrollOffset(thumbXEl, "margin", "x")
          const thumbWidth = thumbXEl.offsetWidth
          const maxThumbOffsetX = scrollbarXEl.offsetWidth - thumbWidth - scrollbarXOffset - thumbXOffset
          const scrollRatioX = maxThumbOffsetX > 0 ? deltaX / maxThumbOffsetX : 0
          viewportEl.scrollLeft = startScrollLeft + scrollRatioX * (scrollableContentWidth - viewportWidth)
          context.set("scrollingX", true)
          refs.get("scrollXTimeout").start(SCROLL_TIMEOUT, () => {
            context.set("scrollingX", false)
          })
        }
      },

      stopDragging({ refs, scope }) {
        refs.set("orientation", null)
        const viewportEl = dom.getViewportEl(scope)
        if (viewportEl) viewportEl.style.scrollSnapType = refs.get("scrollSnapType")
      },

      clearTimeouts({ refs }) {
        refs.get("scrollYTimeout").cancel()
        refs.get("scrollXTimeout").cancel()
        refs.get("scrollEndTimeout").cancel()
      },
    },

    effects: {
      trackContentResize({ scope, send }) {
        const contentEl = dom.getContentEl(scope)
        const rootEl = dom.getRootEl(scope)

        if (!contentEl || !rootEl) return

        const measureTimeout = Timeout.create()
        // after pending scroll events, so a resize doesn't measure against a stale scroll position
        const onResize = () => measureTimeout.start(1, () => send({ type: "THUMB.MEASURE" }))

        const stopObserving = [
          resizeObserverContentBox.observe(contentEl, onResize),
          resizeObserverContentBox.observe(rootEl, onResize),
        ]

        return () => {
          stopObserving.forEach((stop) => stop())
          measureTimeout.cancel()
        }
      },

      trackViewportVisibility({ scope, send }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return
        // measured once it first shows, like after a hidden tab or collapsed panel opens
        const stop = viewportObserver.observe(viewportEl, (entry) => {
          if (entry.intersectionRatio <= 0) return
          send({ type: "THUMB.MEASURE" })
          stop()
        })
        return stop
      },

      trackWheelEvent({ scope, refs, prop }) {
        const rootEl = dom.getRootEl(scope)
        if (!rootEl) return

        const onWheel = (event: WheelEvent) => {
          const viewportEl = dom.getViewportEl(scope)
          if (!viewportEl || event.ctrlKey) return

          const target = getEventTarget<Element>(event)
          const scrollbarYEl = dom.getScrollbarYEl(scope)
          const scrollbarXEl = dom.getScrollbarXEl(scope)

          // Only preventDefault when the inner viewport will actually scroll.
          // If at boundaries, allow the event to bubble for nested scroll chaining.
          if (contains(scrollbarYEl, target)) {
            const canScrollY = viewportEl.scrollHeight > viewportEl.clientHeight
            const atTop = viewportEl.scrollTop === 0 && event.deltaY < 0
            const atBottom =
              viewportEl.scrollTop === viewportEl.scrollHeight - viewportEl.clientHeight && event.deltaY > 0
            const shouldScroll = canScrollY && event.deltaY !== 0 && !(atTop || atBottom)
            if (!shouldScroll) return
            event.preventDefault()
            markUserScroll(refs)
            viewportEl.scrollTop += event.deltaY
          } else if (contains(scrollbarXEl, target)) {
            const maxScrollX = viewportEl.scrollWidth - viewportEl.clientWidth
            const canScrollX = maxScrollX > 0
            // In RTL, `scrollLeft` runs from 0 down to -maxScrollX
            const isRtl = prop("dir") === "rtl"
            const atLeft = viewportEl.scrollLeft === (isRtl ? -maxScrollX : 0) && event.deltaX < 0
            const atRight = viewportEl.scrollLeft === (isRtl ? 0 : maxScrollX) && event.deltaX > 0
            const shouldScroll = canScrollX && event.deltaX !== 0 && !(atLeft || atRight)
            if (!shouldScroll) return
            event.preventDefault()
            markUserScroll(refs)
            viewportEl.scrollLeft += event.deltaX
          }
        }

        return addDomEvent(rootEl, "wheel", onWheel, { passive: false })
      },

      trackDrag({ scope, send, refs, event }) {
        const doc = scope.getDoc()
        const orientation = refs.get("orientation")
        return trackDrag(doc, {
          startPoint: event.point,
          pointerId: event.pointerId,
          onMove({ point }) {
            send({ type: "THUMB.POINTER_MOVE", orientation, point })
          },
          onEnd() {
            // a track press keeps its scrolling state; a thumb drag clears it
            const type = event.type === "SCROLLBAR.POINTER_DOWN" ? "SCROLLBAR.POINTER_UP" : "THUMB.POINTER_UP"
            send({ type, orientation })
          },
        })
      },
    },
  },
})
