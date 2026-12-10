import { createMachine } from "@zag-js/core"
import { addDomEvent, addGlobalEvent, AnimationFrame, raf, Timeout } from "@zag-js/dom-query"
import {
  createSharedIntersectionObserver,
  createSharedMutationObserver,
  resizeObserverBorderBox,
} from "@zag-js/dom-query/observe"
import { trackScrollEnd } from "@zag-js/dom-query/scroll"
import {
  findSnapPoint,
  getClosestSnapIndex,
  getReleaseSnapIndex,
  getScrollSnapPositions,
} from "@zag-js/dom-query/scroll-snap"
import { trackDrag } from "@zag-js/dom-query/drag"
import { nextIndex, prevIndex } from "@zag-js/utils/array"
import { callAll } from "@zag-js/utils/functions"
import { isObject, ensureProps } from "@zag-js/utils/guard"
import { clampValue } from "@zag-js/utils/number"
import * as dom from "./carousel.dom"
import { getPageForIndex, getPageSnapPoints, getFlickVelocity, getSlidesPerMove } from "./carousel.utils"
import type { CarouselSchema, PageChangeReason } from "./carousel.types"
import { Countdown } from "./utils/countdown"

const slideListObserver = /* @__PURE__ */ createSharedMutationObserver({ childList: true, subtree: true })

const DRIFT_THRESHOLD = 1

export const machine = createMachine<CarouselSchema>({
  props({ props }) {
    ensureProps(props, ["count"], "carousel")
    return {
      dir: "ltr",
      defaultPage: 0,
      orientation: "horizontal",
      snapType: "mandatory",
      loop: !!props.autoPlay,
      slidesPerPage: 1,
      slidesPerMove: "auto",
      spacing: "0px",
      autoPlay: false,
      allowMouseDrag: false,
      inViewThreshold: 0.6,
      autoSize: false,
      ...props,
    }
  },

  refs() {
    return {
      scrollEndTimeout: Timeout.create(),
      autoplayCountdown: Countdown.create(),
      scrollFrame: AnimationFrame.create(),
      focusFrame: AnimationFrame.create(),
    }
  },

  initialState({ prop }) {
    return prop("autoPlay") ? "autoplay" : "idle"
  },

  context({ prop, bindable, getContext, getEvent }) {
    return {
      page: bindable<number>(() => ({
        defaultValue: prop("defaultPage"),
        value: prop("page"),
        onChange(page) {
          const ctx = getContext()
          const pageSnapPoints = ctx.get("pageSnapPoints")
          const reason = getEvent().src as PageChangeReason | undefined
          prop("onPageChange")?.({ page: page, pageSnapPoint: pageSnapPoints[page], reason })
        },
      })),
      pageSnapPoints: bindable(() => {
        return {
          defaultValue: prop("autoSize")
            ? Array.from({ length: prop("count") }, (_, i) => i) // Initialize with slide indices for variable width
            : getPageSnapPoints(prop("count"), prop("slidesPerMove"), prop("slidesPerPage")),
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
    canScrollPrevious: ({ prop, context }) => prop("loop") || context.get("page") > 0,
    autoplayInterval: ({ prop }) => {
      const autoPlay = prop("autoPlay")
      return (isObject(autoPlay) ? autoPlay.delay : undefined) ?? 4000
    },
    pauseOnHover: ({ prop }) => {
      const autoPlay = prop("autoPlay")
      return !isObject(autoPlay) || autoPlay.pauseOnHover !== false
    },
  },

  watch({ track, action, context, prop, send, flush }) {
    track([() => prop("slidesPerPage"), () => prop("slidesPerMove")], () => {
      action(["setSnapPoints"])
    })
    track([() => context.get("page")], () => {
      action(["scrollToPage", "focusIndicatorEl", "resetAutoplayCountdown"])
    })
    track([() => prop("orientation"), () => prop("autoSize"), () => prop("dir")], () => {
      // Measure once the new layout is in the DOM
      flush(() => action(["setSnapPoints", "scrollToPage"]))
    })
    // Realign only when the snap points move, so content or size changes don't interrupt a scroll
    track([() => context.get("pageSnapPoints").join(",")], () => {
      send({ type: "SNAP.CHANGE" })
    })
    track([() => prop("count")], () => {
      send({ type: "SNAP.REFRESH" })
    })
    track([() => !!prop("autoPlay")], () => {
      send({ type: prop("autoPlay") ? "AUTOPLAY.START" : "AUTOPLAY.PAUSE", src: "autoplay.prop.change" })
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

  effects: ["trackSlideMutation", "trackSlideIntersections", "trackSlideResize"],

  entry: ["setSnapPoints", "setPage"],

  exit: ["clearScrollEndTimer", "cancelFrames", "clearAutoplayCountdown"],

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
      effects: ["trackDrag"],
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
      initial: "running",
      effects: ["trackDocumentVisibility", "trackScroll"],
      exit: ["invokeAutoplayEnd"],
      on: {
        "SNAP.CHANGE": {
          actions: ["scrollToPageIfDrifted"],
        },
        "DRAGGING.START": {
          target: "dragging",
          actions: ["invokeDragStart"],
        },
        "AUTOPLAY.PAUSE": {
          target: "idle",
        },
      },
      states: {
        running: {
          entry: ["resumeAutoplayCountdown"],
          exit: ["pauseAutoplayCountdown"],
          on: {
            "AUTOPLAY.TICK": {
              actions: ["setNextPage", "invokeAutoplay", "resetAutoplayCountdown", "resumeAutoplayCountdown"],
            },
            "POINTER.ENTER": {
              guard: "pauseOnHover",
              target: "hovered",
            },
          },
        },
        // Holds the countdown while the pointer is over the carousel; leaving finishes the page's delay
        hovered: {
          on: {
            "POINTER.LEAVE": {
              target: "running",
            },
          },
        },
      },
    },
  },

  implementations: {
    guards: {
      isFocused: ({ scope }) => scope.isActiveElement(dom.getItemGroupEl(scope)),
      pauseOnHover: ({ computed }) => computed("pauseOnHover"),
    },

    effects: {
      trackSlideMutation({ scope, send }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return
        dom.syncTabIndex(scope)
        return slideListObserver.observe(el, () => {
          send({ type: "SNAP.REFRESH" })
          dom.syncTabIndex(scope)
        })
      },

      trackSlideResize({ scope, send }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return
        const exec = () => {
          send({ type: "SNAP.REFRESH" })
        }
        const cancelInitialSync = raf(() => {
          exec()
          // sync initial scroll position
          return raf(() => {
            send({ type: "PAGE.SCROLL", instant: true })
          })
        })

        const itemEls = dom.getItemEls(scope)
        itemEls.forEach(exec)
        const cleanups = [
          resizeObserverBorderBox.observe(el, exec),
          ...itemEls.map((el) => resizeObserverBorderBox.observe(el, exec)),
          cancelInitialSync,
        ]
        return callAll(...cleanups)
      },

      trackSlideIntersections({ scope, prop, context }) {
        const el = dom.getItemGroupEl(scope)
        const slideObserver = createSharedIntersectionObserver({ root: el, threshold: prop("inViewThreshold") })

        const onChange = (entry: IntersectionObserverEntry) => {
          const index = Number((entry.target as HTMLElement).dataset.index ?? "-1")
          if (Number.isNaN(index) || index === -1) return
          const slidesInView = context.get("slidesInView")
          context.set(
            "slidesInView",
            entry.isIntersecting
              ? Array.from(new Set([...slidesInView, index]))
              : slidesInView.filter((i) => i !== index),
          )
        }

        const cleanups = dom.getItemEls(scope).map((slide) => slideObserver.observe(slide, onChange))
        return callAll(...cleanups)
      },

      trackScroll({ send, refs, scope }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return

        return trackScrollEnd(el, () => send({ type: "SCROLL.END", src: "scroll" }), {
          timeout: refs.get("scrollEndTimeout"),
        })
      },

      trackSettlingScroll({ send, refs, scope }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return

        return trackScrollEnd(el, () => send({ type: "SCROLL.END", src: "drag" }), {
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
        return addGlobalEvent(doc, "visibilitychange", onVisibilityChange)
      },

      trackDrag({ scope, send, computed, event: press }) {
        // scrolling runs against the pointer
        const axis = () => (computed("isHorizontal") ? "x" : "y")
        return trackDrag(scope.getDoc(), {
          startPoint: press.point,
          onMove({ delta }) {
            send({ type: "DRAGGING", left: -delta.x, top: -delta.y })
          },
          onEnd({ offset, velocity, cancelled }) {
            const flick = cancelled ? 0 : getFlickVelocity(-velocity[axis()], -offset[axis()])
            send({ type: "DRAGGING.END", velocity: flick })
          },
        })
      },

      trackKeyboardScroll({ scope, send, context }) {
        const win = scope.getWin()
        const onKeyDown = (event: KeyboardEvent) => {
          switch (event.key) {
            case "ArrowRight":
              event.preventDefault()
              send({ type: "PAGE.NEXT", src: "keyboard" })
              break
            case "ArrowLeft":
              event.preventDefault()
              send({ type: "PAGE.PREV", src: "keyboard" })
              break
            case "Home":
              event.preventDefault()
              send({ type: "PAGE.SET", index: 0, src: "keyboard" })
              break
            case "End":
              event.preventDefault()
              send({ type: "PAGE.SET", index: context.get("pageSnapPoints").length - 1, src: "keyboard" })
          }
        }
        return addDomEvent(win, "keydown", onKeyDown, { capture: true })
      },
    },

    actions: {
      clearScrollEndTimer({ refs }) {
        refs.get("scrollEndTimeout").cancel()
      },
      resumeAutoplayCountdown({ refs, computed, send }) {
        refs.get("autoplayCountdown").resume(computed("autoplayInterval"), () => {
          send({ type: computed("canScrollNext") ? "AUTOPLAY.TICK" : "AUTOPLAY.PAUSE", src: "autoplay" })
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
      cancelFrames({ refs }) {
        refs.get("scrollFrame").cancel()
        refs.get("focusFrame").cancel()
      },
      scrollToPage({ context, event, scope, computed, flush }) {
        const behavior = event.instant ? "instant" : "smooth"
        // `INDEX.SET` carries a slide index, not a page
        const index = clampValue(context.get("page"), 0, context.get("pageSnapPoints").length - 1)
        const el = dom.getItemGroupEl(scope)
        if (!el) return
        const axis = computed("isHorizontal") ? "left" : "top"
        flush(() => {
          el.scrollTo({ [axis]: context.get("pageSnapPoints")[index], behavior })
        })
      },
      scrollToPageIfDrifted({ context, scope, computed }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return
        const snapPoint = context.get("pageSnapPoints")[context.get("page")]
        if (snapPoint == null) return
        const scrollPos = computed("isHorizontal") ? el.scrollLeft : el.scrollTop
        if (Math.abs(scrollPos - snapPoint) <= DRIFT_THRESHOLD) return
        const axis = computed("isHorizontal") ? "left" : "top"
        el.scrollTo({ [axis]: snapPoint, behavior: "instant" })
      },
      setClosestPage({ context, scope, computed }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return
        const scrollPosition = computed("isHorizontal") ? el.scrollLeft : el.scrollTop
        const snapPoints = context.get("pageSnapPoints")
        if (!snapPoints.length) return

        context.set("page", getClosestSnapIndex(snapPoints, scrollPosition))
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
        const pageSnapPoints = context.get("pageSnapPoints")
        const snapPoint = findSnapPoint(
          el,
          computed("isHorizontal") ? "x" : "y",
          (node) => node.dataset.index === event.index.toString(),
        )

        const page = snapPoint == null ? -1 : pageSnapPoints.findIndex((point) => Math.abs(point - snapPoint) < 1)
        if (page !== -1) {
          context.set("page", page)
          return
        }

        const perMove = getSlidesPerMove(prop("slidesPerMove"), prop("slidesPerPage"))
        const fallbackPage = getPageForIndex(event.index, perMove, pageSnapPoints.length)
        if (fallbackPage != null) context.set("page", fallbackPage)
      },
      setPage({ context, event }) {
        const page = event.index ?? context.get("page")
        context.set("page", page)
      },
      setSnapPoints({ context, computed, scope }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return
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
      endDragging({ scope, context, computed, event, refs }) {
        const el = dom.getItemGroupEl(scope)
        if (!el) return

        const isHorizontal = computed("isHorizontal")
        const scrollPos = isHorizontal ? el.scrollLeft : el.scrollTop

        // Use already-calculated snap points (no DOM recalculation!)
        const snapPoints = context.get("pageSnapPoints")
        if (!snapPoints.length) return

        const target = snapPoints[getReleaseSnapIndex(snapPoints, scrollPos, event.velocity)]

        refs.get("scrollFrame").request(() => {
          el.scrollTo({
            left: isHorizontal ? target : el.scrollLeft,
            top: isHorizontal ? el.scrollTop : target,
            behavior: "smooth",
          })
        })
      },
      focusIndicatorEl({ context, event, scope, refs }) {
        if (!event.focusIndicator) return
        const el = dom.getIndicatorEl(scope, context.get("page"))
        if (!el) return
        refs.get("focusFrame").request(() => el.focus({ preventScroll: true }))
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
