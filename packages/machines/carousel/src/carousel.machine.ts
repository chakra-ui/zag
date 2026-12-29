import { createMachine, type Params } from "@zag-js/core"
import {
  addDomEvent,
  addGlobalEvent,
  AnimationFrame,
  getEventKey,
  getEventTarget,
  isEditableElement,
  isElementVisible,
  isFocusOutside,
  Microtask,
  prefersReducedMotion,
  Timeout,
} from "@zag-js/dom-query"
import { trackDrag } from "@zag-js/dom-query/drag"
import { trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import { createSharedIntersectionObserver, resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import { trackScrollEnd } from "@zag-js/dom-query/scroll"
import {
  findSnapPoint,
  getClosestSnapIndex,
  getReleaseSnapIndex,
  getScrollSnapPositions,
} from "@zag-js/dom-query/scroll-snap"
import { nextIndex, prevIndex } from "@zag-js/utils/array"
import { callAll } from "@zag-js/utils/functions"
import { ensureProps, isObject } from "@zag-js/utils/guard"
import { clampValue } from "@zag-js/utils/number"
import * as dom from "./carousel.dom"
import type { CarouselSchema, PageChangeReason } from "./carousel.types"
import {
  getFlickVelocity,
  getPageForIndex,
  getPageSnapPoints,
  getPlayingChangeReason,
  getSlidesPerMove,
} from "./carousel.utils"
import { Countdown } from "./utils/countdown"
import { getClosestLoopPage, getLapOffset, getLoopTarget } from "./utils/loop"
import { observeSlides, slideListObserver } from "./utils/observe-slides"

const DRIFT_THRESHOLD = 1

export const machine = createMachine<CarouselSchema>({
  props({ props }) {
    ensureProps(props, ["count"], "carousel")
    return {
      dir: "ltr",
      defaultPage: 0,
      orientation: "horizontal",
      snapType: "mandatory",
      loop: !!(props.autoPlay || props.playing || props.defaultPlaying),
      defaultPlaying: !!props.autoPlay,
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
      loop: { length: 0, snapPoints: [] },
      pageDirection: 0,
    }
  },

  initialState({ prop }) {
    return (prop("playing") ?? prop("defaultPlaying")) ? "autoplay" : "idle"
  },

  context({ prop, bindable, getContext, getEvent }) {
    return {
      page: bindable<number>(() => ({
        defaultValue: prop("defaultPage"),
        value: prop("page"),
        onChange(page) {
          const pageSnapPoints = getContext().get("pageSnapPoints")
          const reason = getEvent().src as PageChangeReason | undefined
          prop("onPageChange")?.({ page, pageSnapPoint: pageSnapPoints[page], reason })
        },
      })),
      pageSnapPoints: bindable(() => ({
        // Variable widths start from the slide indices until measured
        defaultValue: prop("autoSize")
          ? Array.from({ length: prop("count") }, (_, i) => i)
          : getPageSnapPoints({
              count: prop("count"),
              slidesPerMove: prop("slidesPerMove"),
              slidesPerPage: prop("slidesPerPage"),
            }),
      })),
      slidesInView: bindable<number[]>(() => ({
        defaultValue: [],
      })),
      mounted: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      hasTabbables: bindable<boolean>(() => ({
        defaultValue: false,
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
      action(["measureSnapPoints"])
    })

    track([() => context.get("page")], () => {
      action(["scrollToPage", "focusIndicator", "resetAutoplayCountdown"])
    })

    track([() => prop("orientation"), () => prop("autoSize"), () => prop("dir")], () => {
      // Measure once the new layout is in the DOM
      flush(() => action(["measureSnapPoints", "scrollToPage"]))
    })

    // Realign only when the snap points move, so content or size changes don't interrupt a scroll
    track([() => context.get("pageSnapPoints").join(",")], () => {
      send({ type: "SNAP.CHANGE" })
    })

    track([() => prop("count")], () => {
      send({ type: "SNAP.REFRESH" })
    })

    track([() => prop("playing")], () => {
      if (prop("playing") === undefined) return
      send({ type: prop("playing") ? "CONTROLLED.PLAY" : "CONTROLLED.STOP" })
    })
  },

  on: {
    "PAGE.NEXT": {
      target: "idle",
      actions: ["clearScrollEndTimeout", "setNextPage"],
    },
    "PAGE.PREV": {
      target: "idle",
      actions: ["clearScrollEndTimeout", "setPrevPage"],
    },
    "PAGE.SET": {
      target: "idle",
      actions: ["clearScrollEndTimeout", "setPage"],
    },
    "INDEX.SET": {
      target: "idle",
      actions: ["clearScrollEndTimeout", "setPageForIndex"],
    },
    "SNAP.REFRESH": {
      actions: ["measureSnapPoints"],
    },
    "PAGE.SCROLL": {
      actions: ["scrollToPage"],
    },
  },

  effects: ["trackFocusVisible", "trackSlideMutation", "trackSlideIntersections", "trackSlideResize", "trackLoopJump"],

  // Align before the first paint, so a loop doesn't show its copies first
  entry: ["measureSnapPoints", "setPage", "scrollToPageIfDrifted", "setMounted", "skipAutoplayForReducedMotion"],

  exit: ["clearScrollEndTimeout", "cancelFrames", "clearAutoplayCountdown"],

  states: {
    idle: {
      on: {
        "SNAP.CHANGE": {
          actions: ["scrollToPageIfDrifted"],
        },
        "DRAGGING.START": {
          target: "dragging",
          actions: ["invokeOnDragStart"],
        },
        "AUTOPLAY.START": [
          {
            guard: "isPlayingControlled",
            actions: ["invokeOnPlay"],
          },
          {
            target: "autoplay",
            actions: ["invokeOnPlay"],
          },
        ],
        "CONTROLLED.PLAY": {
          target: "autoplay",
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
      effects: ["trackKeyboardPaging"],
      on: {
        "SNAP.CHANGE": {
          actions: ["scrollToPageIfDrifted"],
        },
        "VIEWPORT.BLUR": {
          target: "idle",
        },
        "CONTROLLED.PLAY": {
          target: "autoplay",
        },
        "PAGE.NEXT": {
          actions: ["clearScrollEndTimeout", "setNextPage"],
        },
        "PAGE.PREV": {
          actions: ["clearScrollEndTimeout", "setPrevPage"],
        },
        "PAGE.SET": {
          actions: ["clearScrollEndTimeout", "setPage"],
        },
        "INDEX.SET": {
          actions: ["clearScrollEndTimeout", "setPageForIndex"],
        },
        "USER.SCROLL": {
          target: "userScroll",
        },
      },
    },

    dragging: {
      entry: ["cancelScrollFrame"],
      effects: ["trackDrag"],
      on: {
        "DRAGGING.MOVE": {
          actions: ["scrollByDrag", "invokeOnDragMove"],
        },
        "DRAGGING.END": {
          target: "settling",
          actions: ["scrollToReleaseSnap"],
        },
      },
    },

    settling: {
      effects: ["trackSettleEnd"],
      on: {
        "DRAGGING.START": {
          target: "dragging",
          actions: ["clearScrollEndTimeout", "invokeOnDragStart"],
        },
        "SCROLL.END": [
          {
            guard: "isPlayingOn",
            target: "autoplay",
            actions: ["clearScrollEndTimeout", "setClosestPage", "invokeOnDragEnd"],
          },
          {
            guard: "isFocused",
            target: "focus",
            actions: ["clearScrollEndTimeout", "setClosestPage", "invokeOnDragEnd"],
          },
          {
            target: "idle",
            actions: ["clearScrollEndTimeout", "setClosestPage", "invokeOnDragEnd"],
          },
        ],
      },
    },

    userScroll: {
      entry: ["cancelScrollFrame"],
      effects: ["trackScrollEnd"],
      on: {
        "DRAGGING.START": {
          target: "dragging",
          actions: ["invokeOnDragStart"],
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
      effects: ["trackDocumentVisibility", "trackScrollEnd"],
      on: {
        "SNAP.CHANGE": {
          actions: ["scrollToPageIfDrifted"],
        },
        "DRAGGING.START": {
          target: "dragging",
          actions: ["invokeOnDragStart", "invokeOnStop"],
        },
        "AUTOPLAY.PAUSE": [
          {
            guard: "isPlayingControlled",
            actions: ["invokeOnStop"],
          },
          {
            target: "idle",
            actions: ["invokeOnStop"],
          },
        ],
        "CONTROLLED.STOP": {
          target: "idle",
        },
        "VIEWPORT.FOCUS": [
          {
            guard: "isPlayingControlled",
            actions: ["invokeOnStop"],
          },
          {
            target: "focus",
            actions: ["invokeOnStop"],
          },
        ],
        // Paging stops autoplay; a controlled carousel keeps rotating until `playing` changes
        "PAGE.NEXT": [
          {
            guard: "isPlayingControlled",
            actions: ["clearScrollEndTimeout", "setNextPage", "invokeOnStop", "restartAutoplayCountdown"],
          },
          {
            target: "idle",
            actions: ["clearScrollEndTimeout", "setNextPage", "invokeOnStop"],
          },
        ],
        "PAGE.PREV": [
          {
            guard: "isPlayingControlled",
            actions: ["clearScrollEndTimeout", "setPrevPage", "invokeOnStop", "restartAutoplayCountdown"],
          },
          {
            target: "idle",
            actions: ["clearScrollEndTimeout", "setPrevPage", "invokeOnStop"],
          },
        ],
        "PAGE.SET": [
          {
            guard: "isPlayingControlled",
            actions: ["clearScrollEndTimeout", "setPage", "invokeOnStop", "restartAutoplayCountdown"],
          },
          {
            target: "idle",
            actions: ["clearScrollEndTimeout", "setPage", "invokeOnStop"],
          },
        ],
        "INDEX.SET": [
          {
            guard: "isPlayingControlled",
            actions: ["clearScrollEndTimeout", "setPageForIndex", "invokeOnStop", "restartAutoplayCountdown"],
          },
          {
            target: "idle",
            actions: ["clearScrollEndTimeout", "setPageForIndex", "invokeOnStop"],
          },
        ],
      },
      states: {
        running: {
          entry: ["resumeAutoplayCountdown"],
          exit: ["pauseAutoplayCountdown"],
          on: {
            "AUTOPLAY.TICK": {
              actions: ["setNextPage", "resetAutoplayCountdown", "resumeAutoplayCountdown"],
            },
            "POINTER.ENTER": {
              guard: "pauseOnHover",
              target: "hovered",
            },
            "DOC.HIDDEN": {
              target: "hidden",
            },
          },
        },
        // Holds the countdown while the pointer is over the carousel; leaving finishes the page's delay
        hovered: {
          on: {
            "POINTER.LEAVE": {
              target: "running",
            },
            "DOC.HIDDEN": {
              target: "hidden",
            },
          },
        },
        // Holds the countdown while the tab is hidden; showing it again finishes the page's delay
        hidden: {
          on: {
            "DOC.VISIBLE": {
              target: "running",
            },
          },
        },
      },
    },
  },

  implementations: {
    guards: {
      isFocused: ({ scope }) => scope.isActiveElement(dom.getViewportEl(scope)),
      pauseOnHover: ({ computed }) => computed("pauseOnHover"),
      isPlayingControlled: ({ prop }) => prop("playing") !== undefined,
      isPlayingOn: ({ prop }) => prop("playing") === true,
    },

    effects: {
      trackFocusVisible({ scope }) {
        return trackFocusVisible({ root: scope.getRootNode?.() })
      },

      trackSlideMutation({ scope, send, context }) {
        const el = dom.getViewportEl(scope)
        if (!el) return

        const sync = () => {
          dom.syncCloneTabIndex(scope)
          context.set("hasTabbables", dom.hasTabbables(scope))
        }

        // One measure for a burst of mutations, before the browser paints
        const microtask = Microtask.create()
        const refresh = () => {
          microtask.request(() => {
            send({ type: "SNAP.REFRESH" })
            sync()
          })
        }

        sync()
        return callAll(slideListObserver.observe(el, refresh), microtask.cancel)
      },

      trackSlideResize({ scope, send }) {
        const el = dom.getViewportEl(scope)
        if (!el) return

        // The observer reports each slide on its own; measure once for all of them
        const microtask = Microtask.create()
        let visible = isElementVisible(el)

        const refresh = () => {
          microtask.request(() => {
            const wasVisible = visible
            visible = isElementVisible(el)

            send({ type: "SNAP.REFRESH" })
            // Hiding resets the scroll position, so go back to the page
            if (visible && !wasVisible) send({ type: "PAGE.SCROLL", instant: true })
          })
        }

        // Measure after the first layout, then place the track on the page
        const frame = AnimationFrame.create()
        frame.request(() => {
          send({ type: "SNAP.REFRESH" })
          frame.request(() => send({ type: "PAGE.SCROLL", instant: true }))
        })

        return callAll(
          resizeObserverBorderBox.observe(el, refresh),
          observeSlides(scope, (slide) => resizeObserverBorderBox.observe(slide, refresh)),
          frame.cancel,
          microtask.cancel,
        )
      },

      trackSlideIntersections({ scope, prop, context }) {
        const el = dom.getViewportEl(scope)
        const slideObserver = createSharedIntersectionObserver({ root: el, threshold: prop("inViewThreshold") })

        const onChange = (entry: IntersectionObserverEntry) => {
          const index = Number((entry.target as HTMLElement).dataset.index ?? "-1")
          if (Number.isNaN(index) || index === -1) return

          // A removed slide never reports leaving, so drop it here
          const others = context.get("slidesInView").filter((i) => i !== index && i < prop("count"))
          context.set("slidesInView", entry.isIntersecting ? [...others, index] : others)
        }

        return observeSlides(scope, (slide) => slideObserver.observe(slide, onChange))
      },

      trackScrollEnd({ send, refs, scope }) {
        const el = dom.getViewportEl(scope)
        if (!el) return

        return trackScrollEnd(el, () => send({ type: "SCROLL.END", src: "scroll" }), {
          timeout: refs.get("scrollEndTimeout"),
        })
      },

      trackSettleEnd({ send, refs, scope }) {
        const el = dom.getViewportEl(scope)
        if (!el) return

        let stop: VoidFunction | undefined
        const frame = AnimationFrame.create()

        // The drag's last scroll can still end after release, so wait for the settling scroll to start
        frame.request(() => {
          stop = trackScrollEnd(el, () => send({ type: "SCROLL.END", src: "drag" }), {
            delay: 200,
            immediate: true,
            timeout: refs.get("scrollEndTimeout"),
          })
        })

        return () => {
          frame.cancel()
          stop?.()
        }
      },

      // A scroll that settles on a copy jumps a lap to its real slide, which looks the same
      trackLoopJump({ scope, refs, context, computed, prop, watchEffect }) {
        return watchEffect([() => prop("loop")], () => {
          const el = dom.getViewportEl(scope)
          if (!el || !prop("loop")) return

          return trackScrollEnd(el, () => {
            const { length } = refs.get("loop")
            const start = context.get("pageSnapPoints")[0]
            if (!length || start == null) return

            const horizontal = computed("isHorizontal")
            const position = dom.getScrollPosition(el, horizontal)
            const laps = getLapOffset({ position, start, length })
            if (!laps) return

            dom.scrollToPosition(el, { horizontal, position: position - laps * length, behavior: "instant" })
          })
        })
      },

      trackDrag({ scope, send, computed, event: press }) {
        const axis = () => (computed("isHorizontal") ? "x" : "y")

        // Scrolling runs against the pointer
        return trackDrag(scope.getDoc(), {
          startPoint: press.point,
          onMove({ delta }) {
            send({ type: "DRAGGING.MOVE", left: -delta.x, top: -delta.y })
          },
          onEnd({ offset, velocity, cancelled }) {
            const flick = cancelled ? 0 : getFlickVelocity({ velocity: -velocity[axis()], distance: -offset[axis()] })
            send({ type: "DRAGGING.END", velocity: flick })
          },
        })
      },

      trackKeyboardPaging({ scope, send, context, prop }) {
        const onKeyDown = (event: KeyboardEvent) => {
          // Leave the keys to the text fields inside a slide
          if (isEditableElement(getEventTarget(event))) return

          const key = getEventKey(event, { dir: prop("dir"), orientation: prop("orientation") })
          switch (key) {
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
              break
          }
        }

        return addDomEvent(scope.getWin(), "keydown", onKeyDown, { capture: true })
      },

      trackDocumentVisibility({ scope, send }) {
        const doc = scope.getDoc()
        const onVisibilityChange = () => {
          send({ type: doc.visibilityState === "visible" ? "DOC.VISIBLE" : "DOC.HIDDEN" })
        }
        return addGlobalEvent(doc, "visibilitychange", onVisibilityChange)
      },
    },

    actions: {
      measureSnapPoints({ context, computed, scope, refs }) {
        const el = dom.getViewportEl(scope)
        // Every slide measures 0 while hidden
        if (!el || !isElementVisible(el)) return

        const horizontal = computed("isHorizontal")
        const axis = horizontal ? "x" : "y"
        const snapPoints = getScrollSnapPositions(el)[axis]

        // With copies, pages are the real slides' snap points: the first lap from slide 0
        const length = dom.getLoopLength(scope, horizontal)
        const start = length ? findSnapPoint(el, axis, (node) => dom.isFirstSlideEl(node)) : undefined
        const looping = length !== 0 && start != null

        const copiesAdded = looping && !refs.get("loop").length
        refs.set("loop", looping ? { length, snapPoints } : { length: 0, snapPoints: [] })

        const pageSnapPoints = looping
          ? snapPoints.filter((point) => getLapOffset({ position: point, start, length }) === 0)
          : snapPoints
        context.set("pageSnapPoints", pageSnapPoints)
        if (!pageSnapPoints.length) return

        // Write only when out of range, since `page` can lag a render and writing it back would revert a change
        const page = context.get("page")
        const index = clampValue(page, 0, pageSnapPoints.length - 1)
        if (index !== page) context.set("page", index)

        // Copies just went in before the slides: shift by their width before the browser paints
        if (copiesAdded) {
          dom.scrollToPosition(el, { horizontal, position: pageSnapPoints[index], behavior: "instant" })
        }
      },

      setMounted({ context }) {
        context.set("mounted", true)
      },

      setNextPage({ context, prop, state, refs }) {
        const loop = state.matches("autoplay") || prop("loop")
        refs.set("pageDirection", 1)
        context.set("page", nextIndex(context.get("pageSnapPoints"), context.get("page"), { loop }))
      },

      setPrevPage({ context, prop, state, refs }) {
        const loop = state.matches("autoplay") || prop("loop")
        refs.set("pageDirection", -1)
        context.set("page", prevIndex(context.get("pageSnapPoints"), context.get("page"), { loop }))
      },

      setPage({ context, event, refs }) {
        const page = event.index ?? context.get("page")
        refs.set("pageDirection", Math.sign(page - context.get("page")))
        context.set("page", page)
      },

      setPageForIndex({ context, event, computed, scope, prop, refs }) {
        const el = dom.getViewportEl(scope)
        if (!el) return

        const pageSnapPoints = context.get("pageSnapPoints")
        const axis = computed("isHorizontal") ? "x" : "y"
        const snapPoint = findSnapPoint(el, axis, (node) => dom.isSlideEl(node, event.index))

        let page = snapPoint == null ? -1 : pageSnapPoints.findIndex((point) => Math.abs(point - snapPoint) < 1)
        if (page === -1) {
          const perMove = getSlidesPerMove({
            slidesPerMove: prop("slidesPerMove"),
            slidesPerPage: prop("slidesPerPage"),
          })
          page = getPageForIndex({ index: event.index, perMove, pageCount: pageSnapPoints.length }) ?? -1
        }
        if (page === -1) return

        refs.set("pageDirection", Math.sign(page - context.get("page")))
        context.set("page", page)
      },

      setClosestPage({ context, scope, computed, refs, send }) {
        const el = dom.getViewportEl(scope)
        if (!el || !isElementVisible(el)) return

        const snapPoints = context.get("pageSnapPoints")
        if (!snapPoints.length) return

        const position = dom.getScrollPosition(el, computed("isHorizontal"))
        const { length } = refs.get("loop")
        const page = length
          ? getClosestLoopPage({ pageSnapPoints: snapPoints, position, length })
          : getClosestSnapIndex(snapPoints, position)

        refs.set("pageDirection", 0)
        context.set("page", page)

        // A controlled page can refuse the scroll, so go back to the one the owner kept
        refs.get("scrollFrame").request(() => {
          if (context.get("page") !== page) send({ type: "PAGE.SCROLL" })
        })
      },

      scrollToPage({ context, event, scope, computed, flush, refs }) {
        const el = dom.getViewportEl(scope)
        if (!el) return

        // `INDEX.SET` carries a slide index, not a page
        const index = clampValue(context.get("page"), 0, context.get("pageSnapPoints").length - 1)
        const behavior = event.instant ? "instant" : dom.getScrollBehavior(scope)
        const horizontal = computed("isHorizontal")

        const direction = refs.get("pageDirection")
        refs.set("pageDirection", 0)

        // A pending realign would cut this scroll short
        refs.get("scrollFrame").cancel()

        flush(() => {
          const target = context.get("pageSnapPoints")[index]
          const { length, snapPoints } = refs.get("loop")

          if (!length || event.instant) {
            dom.scrollToPosition(el, { horizontal, position: target, behavior })
            return
          }

          // Looping, a move keeps its direction, so the last page moves on to the first
          const position = dom.getScrollPosition(el, horizontal)
          const loopTarget = getLoopTarget({ target, position, length, snapPoints, direction })
          if (loopTarget.jump) {
            dom.scrollToPosition(el, { horizontal, position: position + loopTarget.jump, behavior: "instant" })
          }
          dom.scrollToPosition(el, { horizontal, position: loopTarget.target, behavior })
        })
      },

      scrollToPageIfDrifted({ context, scope, computed, refs }) {
        const el = dom.getViewportEl(scope)
        if (!el) return

        const realign = () => {
          const snapPoint = context.get("pageSnapPoints")[context.get("page")]
          if (snapPoint == null) return

          const horizontal = computed("isHorizontal")
          const position = dom.getScrollPosition(el, horizontal)
          if (Math.abs(position - snapPoint) <= DRIFT_THRESHOLD) return

          dom.scrollToPosition(el, { horizontal, position: snapPoint, behavior: "instant" })
        }

        realign()
        // Chrome adds the last step of an interrupted smooth scroll a frame later
        refs.get("scrollFrame").request(realign)
      },

      scrollByDrag({ scope, event }) {
        const el = dom.getViewportEl(scope)
        el?.scrollBy({ left: event.left, top: event.top, behavior: "instant" })
      },

      scrollToReleaseSnap({ scope, context, computed, event, refs }) {
        const el = dom.getViewportEl(scope)
        if (!el) return

        // Looping, a release can land on a copy
        const { length, snapPoints: loopSnapPoints } = refs.get("loop")
        const snapPoints = length ? loopSnapPoints : context.get("pageSnapPoints")
        if (!snapPoints.length) return

        const horizontal = computed("isHorizontal")
        const index = getReleaseSnapIndex(snapPoints, dom.getScrollPosition(el, horizontal), event.velocity)

        refs.get("scrollFrame").request(() => {
          dom.scrollToPosition(el, {
            horizontal,
            position: snapPoints[index],
            behavior: dom.getScrollBehavior(scope),
          })
        })
      },

      focusIndicator({ context, event, scope, refs }) {
        if (!event.focusIndicator) return

        const el = dom.getIndicatorEl(scope, context.get("page"))
        if (!el) return

        const focusedEl = scope.getActiveElement()
        const containers = [dom.getRootEl(scope)]

        refs.get("focusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          // Focus moved out of the carousel in the meantime
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          el.focus({ preventScroll: true })
        })
      },

      resumeAutoplayCountdown({ refs, computed, send }) {
        resumeCountdown({ refs, computed, send })
      },

      pauseAutoplayCountdown({ refs }) {
        refs.get("autoplayCountdown").pause()
      },

      resetAutoplayCountdown({ refs }) {
        refs.get("autoplayCountdown").reset()
      },

      restartAutoplayCountdown({ state, refs, computed, send }) {
        if (!state.matches("autoplay.running")) return
        refs.get("autoplayCountdown").reset()
        resumeCountdown({ refs, computed, send })
      },

      clearAutoplayCountdown({ refs }) {
        refs.get("autoplayCountdown").clear()
      },

      skipAutoplayForReducedMotion({ state, prop, scope, send }) {
        if (prop("playing") !== undefined || !state.matches("autoplay")) return
        if (!prefersReducedMotion(scope.getWin())) return
        send({ type: "AUTOPLAY.PAUSE", src: "reduced-motion" })
      },

      clearScrollEndTimeout({ refs }) {
        refs.get("scrollEndTimeout").cancel()
      },

      // The user moved the viewport, so a pending scroll no longer applies
      cancelScrollFrame({ refs }) {
        refs.get("scrollFrame").cancel()
      },

      cancelFrames({ refs }) {
        refs.get("scrollFrame").cancel()
        refs.get("focusFrame").cancel()
      },

      invokeOnDragStart({ context, prop }) {
        prop("onDragStatusChange")?.({ type: "dragging.start", isDragging: true, page: context.get("page") })
      },

      invokeOnDragMove({ context, prop }) {
        prop("onDragStatusChange")?.({ type: "dragging", isDragging: true, page: context.get("page") })
      },

      invokeOnDragEnd({ context, prop }) {
        prop("onDragStatusChange")?.({ type: "dragging.end", isDragging: false, page: context.get("page") })
      },

      invokeOnPlay({ prop, event }) {
        prop("onPlayingChange")?.({ playing: true, reason: getPlayingChangeReason(event) })
      },

      invokeOnStop({ prop, event }) {
        prop("onPlayingChange")?.({ playing: false, reason: getPlayingChangeReason(event) })
      },
    },
  },
})

// Turns the page once the delay is used up, or stops on the last page without `loop`
function resumeCountdown({ refs, computed, send }: Pick<Params<CarouselSchema>, "refs" | "computed" | "send">) {
  refs.get("autoplayCountdown").resume(computed("autoplayInterval"), () => {
    if (computed("canScrollNext")) send({ type: "AUTOPLAY.TICK", src: "autoplay" })
    else send({ type: "AUTOPLAY.PAUSE", src: "end" })
  })
}
