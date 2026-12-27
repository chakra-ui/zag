import { createMachine } from "@zag-js/core"
import {
  addDomEvent,
  AnimationFrame,
  getEventKey,
  getEventTarget,
  isEditableElement,
  isElementVisible,
  isFocusOutside,
  resizeObserverBorderBox,
  Timeout,
  trackPointerMove,
  trackScrollEnd,
} from "@zag-js/dom-query"
import { trackFocusVisible } from "@zag-js/focus-visible"
import { findSnapPoint, getScrollSnapPositions } from "@zag-js/scroll-snap"
import { add, callAll, clampValue, ensureProps, isObject, nextIndex, prevIndex, remove, uniq } from "@zag-js/utils"
import * as dom from "./carousel.dom"
import type { CarouselSchema } from "./carousel.types"
import { Countdown } from "./utils/countdown"
import { observeSlides } from "./utils/observe-slides"

const DRIFT_THRESHOLD = 1

export const machine = createMachine<CarouselSchema>({
  props({ props }) {
    ensureProps(props, ["slideCount"], "carousel")
    return {
      dir: "ltr",
      defaultPage: 0,
      orientation: "horizontal",
      snapType: "mandatory",
      loop: !!props.autoplay,
      slidesPerPage: 1,
      slidesPerMove: "auto",
      spacing: "0px",
      autoplay: false,
      allowMouseDrag: false,
      inViewThreshold: 0.6,
      autoSize: false,
      ...props,
    }
  },

  refs() {
    return {
      focusFrame: AnimationFrame.create(),
      scrollFrame: AnimationFrame.create(),
      scrollEndTimeout: Timeout.create(),
      autoplayCountdown: Countdown.create(),
    }
  },

  initialState({ prop }) {
    return prop("autoplay") ? "autoplay" : "idle"
  },

  context({ prop, bindable, getContext }) {
    return {
      page: bindable<number>(() => ({
        defaultValue: prop("defaultPage"),
        value: prop("page"),
        onChange(page) {
          const ctx = getContext()
          const pageSnapPoints = ctx.get("pageSnapPoints")
          prop("onPageChange")?.({ page: page, pageSnapPoint: pageSnapPoints[page] })
        },
      })),
      pageSnapPoints: bindable(() => {
        return {
          defaultValue: prop("autoSize")
            ? Array.from({ length: prop("slideCount") }, (_, i) => i) // Initialize with slide indices for variable width
            : getPageSnapPoints(prop("slideCount"), prop("slidesPerMove"), prop("slidesPerPage")),
        }
      }),
      slidesInView: bindable<number[]>(() => ({
        defaultValue: [],
      })),
    }
  },

  computed: {
    isRtl: ({ prop }) => prop("dir") === "rtl",
    isHorizontal: ({ prop }) => prop("orientation") === "horizontal",
    canScrollNext: ({ prop, context }) =>
      prop("loop") || context.get("page") < context.get("pageSnapPoints").length - 1,
    canScrollPrev: ({ prop, context }) => prop("loop") || context.get("page") > 0,
    autoplayInterval: ({ prop }) => {
      const autoplay = prop("autoplay")
      return isObject(autoplay) ? autoplay.delay : 4000
    },
  },

  watch({ track, action, context, prop, send }) {
    track([() => prop("slidesPerPage"), () => prop("slidesPerMove")], () => {
      action(["setSnapPoints"])
    })
    track([() => context.get("page")], () => {
      action(["scrollToPage", "focusIndicatorEl", "resetAutoplayCountdown"])
    })
    track([() => prop("orientation"), () => prop("autoSize"), () => prop("dir")], () => {
      action(["setSnapPoints", "scrollToPage"])
    })
    // Realign only when the snap points move, so content or size changes don't interrupt a scroll
    track([() => context.get("pageSnapPoints").join(",")], () => {
      send({ type: "SNAP.CHANGE" })
    })
    track([() => prop("slideCount")], () => {
      send({ type: "SNAP.REFRESH", src: "slide.count" })
    })
    track([() => !!prop("autoplay")], () => {
      send({ type: prop("autoplay") ? "AUTOPLAY.START" : "AUTOPLAY.PAUSE", src: "autoplay.prop.change" })
    })
  },

  on: {
    "PAGE.NEXT": {
      target: "idle",
      actions: ["clearScrollEndTimer", "setNextPage"],
    },
    "PAGE.PREV": {
      target: "idle",
      actions: ["clearScrollEndTimer", "setPrevPage"],
    },
    "PAGE.SET": {
      target: "idle",
      actions: ["clearScrollEndTimer", "setPage"],
    },
    "INDEX.SET": {
      target: "idle",
      actions: ["clearScrollEndTimer", "setMatchingPage"],
    },
    "SNAP.REFRESH": {
      actions: ["setSnapPoints"],
    },
    "PAGE.SCROLL": {
      actions: ["scrollToPage"],
    },
  },

  effects: ["trackFocusVisible", "trackSlideMutation", "trackSlideIntersections", "trackSlideResize"],

  entry: ["setSnapPoints", "setPage"],

  exit: ["clearScrollEndTimer", "clearAutoplayCountdown", "cancelFrames"],

  states: {
    idle: {
      on: {
        "SNAP.CHANGE": {
          actions: ["scrollToPageIfDrifted"],
        },
        "DRAGGING.START": {
          target: "dragging",
          actions: ["invokeDragStart"],
        },
        "AUTOPLAY.START": {
          target: "autoplay",
          actions: ["invokeAutoplayStart"],
        },
        "USER.SCROLL": {
          target: "userScroll",
        },
        "VIEWPORT.FOCUS": {
          target: "focus",
        },
      },
    },

    focus: {
      effects: ["trackKeyboardScroll"],
      on: {
        "SNAP.CHANGE": {
          actions: ["scrollToPageIfDrifted"],
        },
        "VIEWPORT.BLUR": {
          target: "idle",
        },
        "PAGE.NEXT": {
          actions: ["clearScrollEndTimer", "setNextPage"],
        },
        "PAGE.PREV": {
          actions: ["clearScrollEndTimer", "setPrevPage"],
        },
        "PAGE.SET": {
          actions: ["clearScrollEndTimer", "setPage"],
        },
        "INDEX.SET": {
          actions: ["clearScrollEndTimer", "setMatchingPage"],
        },
        "USER.SCROLL": {
          target: "userScroll",
        },
      },
    },

    dragging: {
      effects: ["trackPointerMove"],
      on: {
        DRAGGING: {
          actions: ["scrollSlides", "invokeDragging"],
        },
        "DRAGGING.END": {
          target: "settling",
          actions: ["endDragging"],
        },
      },
    },

    settling: {
      effects: ["trackSettlingScroll"],
      on: {
        "DRAGGING.START": {
          target: "dragging",
          actions: ["clearScrollEndTimer", "invokeDragStart"],
        },
        "SCROLL.END": [
          {
            guard: "isFocused",
            target: "focus",
            actions: ["clearScrollEndTimer", "setClosestPage", "invokeDraggingEnd"],
          },
          {
            target: "idle",
            actions: ["clearScrollEndTimer", "setClosestPage", "invokeDraggingEnd"],
          },
        ],
      },
    },

    userScroll: {
      effects: ["trackScroll"],
      on: {
        "DRAGGING.START": {
          target: "dragging",
          actions: ["invokeDragStart"],
        },
        "SCROLL.END": [
          {
            guard: "isFocused",
            target: "focus",
            actions: ["setClosestPage"],
          },
          {
            target: "idle",
            actions: ["setClosestPage"],
          },
        ],
      },
    },

    autoplay: {
      effects: ["trackDocumentVisibility", "trackScroll"],
      entry: ["resumeAutoplayCountdown"],
      exit: ["pauseAutoplayCountdown", "invokeAutoplayEnd"],
      on: {
        "SNAP.CHANGE": {
          actions: ["scrollToPageIfDrifted"],
        },
        "AUTOPLAY.TICK": {
          actions: ["setNextPage", "invokeAutoplay", "resetAutoplayCountdown", "resumeAutoplayCountdown"],
        },
        "DRAGGING.START": {
          target: "dragging",
          actions: ["invokeDragStart"],
        },
        "AUTOPLAY.PAUSE": {
          target: "idle",
        },
      },
    },
  },

  implementations: {
    guards: {
      isFocused: ({ scope }) => scope.isActiveElement(dom.getItemGroupEl(scope)),
    },

    effects: {
      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode?.() })
      },

      trackSlideMutation({ scope, send }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return
        const win = scope.getWin()
        const observer = new win.MutationObserver(() => {
          send({ type: "SNAP.REFRESH", src: "slide.mutation" })
          dom.syncTabIndex(scope)
        })
        dom.syncTabIndex(scope)
        observer.observe(el, { childList: true, subtree: true })
        return () => observer.disconnect()
      },

      trackSlideResize({ scope, send }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return

        let visible = isElementVisible(el)
        const exec = () => {
          const wasVisible = visible
          visible = isElementVisible(el)

          send({ type: "SNAP.REFRESH", src: "slide.resize" })
          // Hiding resets the scroll position, so go back to the page
          if (visible && !wasVisible) send({ type: "PAGE.SCROLL", instant: true })
        }

        const frame = AnimationFrame.create()
        frame.request(() => {
          exec()
          // sync initial scroll position
          frame.request(() => send({ type: "PAGE.SCROLL", instant: true }))
        })

        exec()
        return callAll(
          resizeObserverBorderBox.observe(el, exec),
          observeSlides(scope, (slide) => resizeObserverBorderBox.observe(slide, exec)),
          () => frame.cancel(),
        )
      },

      trackSlideIntersections({ scope, prop, context }) {
        const el = dom.getItemGroupEl(scope)
        const win = scope.getWin()

        const observer = new win.IntersectionObserver(
          (entries) => {
            const slidesInView = entries.reduce((acc, entry) => {
              const target = entry.target as HTMLElement
              const index = Number(target.dataset.index ?? "-1")
              if (index == null || Number.isNaN(index) || index === -1) return acc
              return entry.isIntersecting ? add(acc, index) : remove(acc, index)
            }, context.get("slidesInView"))

            // A removed slide never reports leaving, so drop it here
            context.set(
              "slidesInView",
              uniq(slidesInView).filter((index) => index < prop("slideCount")),
            )
          },
          {
            root: el,
            threshold: prop("inViewThreshold"),
          },
        )

        const cleanup = observeSlides(scope, (slide) => {
          observer.observe(slide)
          return () => observer.unobserve(slide)
        })
        return () => {
          cleanup?.()
          observer.disconnect()
        }
      },

      trackScroll({ send, refs, scope }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return

        return trackScrollEnd(el, () => send({ type: "SCROLL.END" }), { timeout: refs.get("scrollEndTimeout") })
      },

      trackSettlingScroll({ send, refs, scope }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return

        return trackScrollEnd(el, () => send({ type: "SCROLL.END" }), {
          delay: 200,
          immediate: true,
          timeout: refs.get("scrollEndTimeout"),
        })
      },

      trackDocumentVisibility({ scope, send }) {
        const doc = scope.getDoc()
        const onVisibilityChange = () => {
          if (doc.visibilityState === "visible") return
          send({ type: "AUTOPLAY.PAUSE", src: "doc.hidden" })
        }
        return addDomEvent(doc, "visibilitychange", onVisibilityChange)
      },

      trackPointerMove({ scope, send }) {
        const doc = scope.getDoc()
        return trackPointerMove(doc, {
          onPointerMove({ event }) {
            send({ type: "DRAGGING", left: -event.movementX, top: -event.movementY })
          },
          onPointerUp() {
            send({ type: "DRAGGING.END" })
          },
        })
      },

      trackKeyboardScroll({ scope, send, context, prop }) {
        const win = scope.getWin()
        const onKeyDown = (event: KeyboardEvent) => {
          // Leave the keys to the text fields inside a slide
          if (isEditableElement(getEventTarget(event))) return
          switch (getEventKey(event, { dir: prop("dir"), orientation: prop("orientation") })) {
            case "ArrowRight":
              event.preventDefault()
              send({ type: "PAGE.NEXT" })
              break
            case "ArrowLeft":
              event.preventDefault()
              send({ type: "PAGE.PREV" })
              break
            case "Home":
              event.preventDefault()
              send({ type: "PAGE.SET", index: 0 })
              break
            case "End":
              event.preventDefault()
              send({ type: "PAGE.SET", index: context.get("pageSnapPoints").length - 1 })
          }
        }
        return addDomEvent(win, "keydown", onKeyDown, { capture: true })
      },
    },

    actions: {
      clearScrollEndTimer({ refs }) {
        refs.get("scrollEndTimeout").clear()
      },
      resumeAutoplayCountdown({ refs, computed, send }) {
        refs.get("autoplayCountdown").resume(computed("autoplayInterval"), () => {
          send({ type: computed("canScrollNext") ? "AUTOPLAY.TICK" : "AUTOPLAY.PAUSE", src: "autoplay.interval" })
        })
      },
      pauseAutoplayCountdown({ refs }) {
        refs.get("autoplayCountdown").pause()
      },
      resetAutoplayCountdown({ refs }) {
        refs.get("autoplayCountdown").reset()
      },
      clearAutoplayCountdown({ refs }) {
        refs.get("autoplayCountdown").clear()
      },
      scrollToPage({ context, event, scope, computed, flush, refs }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return
        const behavior = event.instant ? "instant" : dom.getScrollBehavior(scope)
        // `INDEX.SET` carries a slide index, not a page
        const index = clampValue(context.get("page"), 0, context.get("pageSnapPoints").length - 1)
        // A pending realign would cut this scroll short
        refs.get("scrollFrame").cancel()
        const axis = computed("isHorizontal") ? "left" : "top"
        flush(() => {
          el.scrollTo({ [axis]: context.get("pageSnapPoints")[index], behavior })
        })
      },
      scrollToPageIfDrifted({ context, scope, computed, refs }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return

        const realign = () => {
          const snapPoint = context.get("pageSnapPoints")[context.get("page")]
          if (snapPoint == null) return
          const scrollPos = computed("isHorizontal") ? el.scrollLeft : el.scrollTop
          if (Math.abs(scrollPos - snapPoint) <= DRIFT_THRESHOLD) return
          const axis = computed("isHorizontal") ? "left" : "top"
          el.scrollTo({ [axis]: snapPoint, behavior: "instant" })
        }

        realign()
        // Chrome adds the last step of an interrupted smooth scroll a frame later
        refs.get("scrollFrame").request(realign)
      },
      setClosestPage({ context, scope, computed }) {
        const el = dom.getItemGroupEl(scope)
        if (!el || !isElementVisible(el)) return
        const scrollPosition = computed("isHorizontal") ? el.scrollLeft : el.scrollTop
        const snapPoints = context.get("pageSnapPoints")
        if (!snapPoints.length) return

        const page = snapPoints.reduce((closestIndex, snapPoint, index) => {
          const currentDistance = Math.abs(snapPoint - scrollPosition)
          const closestDistance = Math.abs(snapPoints[closestIndex] - scrollPosition)
          return currentDistance < closestDistance ? index : closestIndex
        }, 0)

        context.set("page", page)
      },
      setNextPage({ context, prop, state }) {
        const loop = state.matches("autoplay") || prop("loop")
        const page = nextIndex(context.get("pageSnapPoints"), context.get("page"), { loop })
        context.set("page", page)
      },
      setPrevPage({ context, prop, state }) {
        const loop = state.matches("autoplay") || prop("loop")
        const page = prevIndex(context.get("pageSnapPoints"), context.get("page"), { loop })
        context.set("page", page)
      },
      setMatchingPage({ context, event, computed, scope, prop }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return
        const snapPoint = findSnapPoint(
          el,
          computed("isHorizontal") ? "x" : "y",
          (node) => node.dataset.index === event.index.toString(),
        )

        const pageSnapPoints = context.get("pageSnapPoints")
        let page = snapPoint == null ? -1 : pageSnapPoints.findIndex((point) => Math.abs(point - snapPoint) < 1)
        // Only the first slide of a page snaps, so find the page the slide is in
        if (page === -1) {
          const perMove = getSlidesPerMove({
            slidesPerMove: prop("slidesPerMove"),
            slidesPerPage: prop("slidesPerPage"),
          })
          if (perMove <= 0 || !pageSnapPoints.length) return
          page = clampValue(Math.floor(event.index / perMove), 0, pageSnapPoints.length - 1)
        }
        context.set("page", page)
      },
      setPage({ context, event }) {
        const page = event.index ?? context.get("page")
        context.set("page", page)
      },
      setSnapPoints({ context, computed, scope }) {
        const el = dom.getItemGroupEl(scope)
        // Every slide measures 0 while hidden
        if (!el || !isElementVisible(el)) return
        const scrollSnapPoints = getScrollSnapPositions(el)
        const pageSnapPoints = computed("isHorizontal") ? scrollSnapPoints.x : scrollSnapPoints.y
        context.set("pageSnapPoints", pageSnapPoints)

        // Write only when out of range, since `page` can lag a render and writing it back would revert a change
        if (!pageSnapPoints.length) return
        const page = context.get("page")
        const index = clampValue(page, 0, pageSnapPoints.length - 1)
        if (index !== page) context.set("page", index)
      },
      scrollSlides({ scope, event }) {
        const el = dom.getItemGroupEl(scope)
        el?.scrollBy({ left: event.left, top: event.top, behavior: "instant" })
      },
      endDragging({ scope, context, computed, refs }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return

        const isHorizontal = computed("isHorizontal")
        const scrollPos = isHorizontal ? el.scrollLeft : el.scrollTop

        // Use already-calculated snap points (no DOM recalculation!)
        const snapPoints = context.get("pageSnapPoints")
        if (!snapPoints.length) return

        // Find closest snap point
        const closest = snapPoints.reduce((closest, curr) => {
          return Math.abs(curr - scrollPos) < Math.abs(closest - scrollPos) ? curr : closest
        }, snapPoints[0])

        refs.get("scrollFrame").request(() => {
          // Scroll to closest snap point
          el.scrollTo({
            left: isHorizontal ? closest : el.scrollLeft,
            top: isHorizontal ? el.scrollTop : closest,
            behavior: dom.getScrollBehavior(scope),
          })
        })
      },
      focusIndicatorEl({ context, event, scope, refs }) {
        if (event.src !== "indicator") return
        const el = dom.getIndicatorEl(scope, context.get("page"))
        if (!el) return
        const focusedEl = scope.getActiveElement()
        const rootEl = dom.getRootEl(scope)
        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, [rootEl])) return
          el.focus({ preventScroll: true })
        })
      },
      cancelFrames({ refs }) {
        refs.get("focusFrame").cancel()
        refs.get("scrollFrame").cancel()
      },
      invokeDragStart({ context, prop }) {
        prop("onDragStatusChange")?.({ type: "dragging.start", isDragging: true, page: context.get("page") })
      },
      invokeDragging({ context, prop }) {
        prop("onDragStatusChange")?.({ type: "dragging", isDragging: true, page: context.get("page") })
      },
      invokeDraggingEnd({ context, prop }) {
        prop("onDragStatusChange")?.({ type: "dragging.end", isDragging: false, page: context.get("page") })
      },
      invokeAutoplay({ context, prop }) {
        prop("onAutoplayStatusChange")?.({ type: "autoplay", isPlaying: true, page: context.get("page") })
      },
      invokeAutoplayStart({ context, prop }) {
        prop("onAutoplayStatusChange")?.({ type: "autoplay.start", isPlaying: true, page: context.get("page") })
      },
      invokeAutoplayEnd({ context, prop }) {
        prop("onAutoplayStatusChange")?.({ type: "autoplay.stop", isPlaying: false, page: context.get("page") })
      },
    },
  },
})

interface SlidesPerMoveOptions {
  slidesPerMove: number | "auto"
  slidesPerPage: number
}

function getSlidesPerMove({ slidesPerMove, slidesPerPage }: SlidesPerMoveOptions) {
  return slidesPerMove === "auto" ? Math.floor(slidesPerPage) : slidesPerMove
}

function getPageSnapPoints(totalSlides: number | undefined, slidesPerMove: number | "auto", slidesPerPage: number) {
  // If there are no total slides or if slidesPerPage is 0, do nothing.
  if (totalSlides == null || slidesPerPage <= 0) {
    return []
  }

  const snapPoints: number[] = []
  const perMove = getSlidesPerMove({ slidesPerMove, slidesPerPage })

  // An additional safety check in case perMove becomes 0 through other means
  if (perMove <= 0) {
    return []
  }

  for (let i = 0; i < totalSlides; i += perMove) {
    // Ensure we don't create a snap point that would go beyond the available slides
    if (i + slidesPerPage > totalSlides) break
    snapPoints.push(i)
  }
  return snapPoints
}
