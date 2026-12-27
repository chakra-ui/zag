import {
  ariaAttr,
  contains,
  dataAttr,
  getEventKey,
  getEventPoint,
  getEventTarget,
  isLeftClick,
} from "@zag-js/dom-query"
import { isFocusVisible } from "@zag-js/dom-query/focus-visible"
import { isFocusable } from "@zag-js/dom-query/tabbable"
import type { EventKeyMap, NormalizeProps, PropTypes, Required } from "@zag-js/types"
import { mergeWithDefault } from "@zag-js/utils/object"
import { clampValue } from "@zag-js/utils/number"
import { parts } from "./carousel.anatomy"
import * as dom from "./carousel.dom"
import { getCloneCount, getSlidesPerMove, isSnapTarget } from "./carousel.utils"
import type {
  CarouselApi,
  CarouselService,
  IndicatorProps,
  IndicatorState,
  IntlTranslations,
  ItemProps,
  ItemState,
} from "./carousel.types"

const defaultTranslations: Required<IntlTranslations> = {
  nextTrigger: "Next slide",
  previousTrigger: "Previous slide",
  indicator: (index) => `Go to slide ${index + 1}`,
  item: (index, count) => `${index + 1} of ${count}`,
  autoplayStart: "Start slide rotation",
  autoplayStop: "Stop slide rotation",
  progressText: ({ page, totalPages }) => `${page} / ${totalPages}`,
}

export function connect<T extends PropTypes>(service: CarouselService, normalize: NormalizeProps<T>): CarouselApi<T> {
  const { state, context, computed, send, scope, prop } = service

  const isPlaying = state.matches("autoplay")
  const isDragging = state.matches("dragging")
  const isSettling = state.matches("settling")

  const canScrollNext = computed("canScrollNext")
  const canScrollPrevious = computed("canScrollPrevious")
  const horizontal = computed("isHorizontal")
  const autoSize = prop("autoSize")

  const pageSnapPoints = Array.from(context.get("pageSnapPoints"))
  const page = context.get("page")
  const activePage = pageSnapPoints.length ? clampValue(page, 0, pageSnapPoints.length - 1) : 0
  const slidesPerPage = prop("slidesPerPage")
  const perMove = getSlidesPerMove({ slidesPerMove: prop("slidesPerMove"), slidesPerPage })

  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getItemState(props: ItemProps): ItemState {
    return { index: props.index, inView: context.get("slidesInView").includes(props.index) }
  }

  function getItemStyle(props: ItemProps) {
    return {
      flex: "0 0 auto",
      [horizontal ? "maxWidth" : "maxHeight"]: "100%",
      scrollSnapAlign: isSnapTarget({ index: props.index, perMove }) ? (props.snapAlign ?? "start") : undefined,
    }
  }

  function getIndicatorState(props: IndicatorProps): IndicatorState {
    return { index: props.index, current: props.index === activePage, readOnly: !!props.readOnly }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    isPlaying,
    isDragging,
    page: activePage,
    pageSnapPoints,
    canScrollNext,
    canScrollPrevious,
    getProgress() {
      return activePage / pageSnapPoints.length
    },
    getProgressText() {
      const details = { page: activePage + 1, totalPages: pageSnapPoints.length }
      return translations.progressText?.(details) ?? ""
    },
    scrollToIndex(index, instant) {
      send({ type: "INDEX.SET", index, instant, src: "script" })
    },
    scrollTo(index, instant) {
      send({ type: "PAGE.SET", index, instant, src: "script" })
    },
    scrollNext(instant) {
      send({ type: "PAGE.NEXT", instant, src: "script" })
    },
    scrollPrevious(instant) {
      send({ type: "PAGE.PREV", instant, src: "script" })
    },
    play() {
      send({ type: "AUTOPLAY.START", src: "script" })
    },
    pause() {
      send({ type: "AUTOPLAY.PAUSE", src: "script" })
    },
    isInView(index) {
      return context.get("slidesInView").includes(index)
    },
    refresh() {
      send({ type: "SNAP.REFRESH" })
    },

    getRootProps() {
      return normalize.element({
        ...parts.root.attrs(scope.id),
        role: "region",
        "aria-roledescription": "carousel",
        "data-orientation": prop("orientation"),
        dir: prop("dir"),
        onPointerEnter(event) {
          if (event.pointerType === "touch") return
          send({ type: "POINTER.ENTER" })
        },
        onPointerLeave(event) {
          if (event.pointerType === "touch") return
          send({ type: "POINTER.LEAVE" })
        },
        style: {
          "--slides-per-page": slidesPerPage,
          "--slide-spacing": prop("spacing"),
          "--slide-item-size": autoSize
            ? "auto"
            : "calc(100% / var(--slides-per-page) - var(--slide-spacing) * (var(--slides-per-page) - 1) / var(--slides-per-page))",
        },
      })
    },

    getViewportProps() {
      return normalize.element({
        ...parts.viewport.attrs(scope.id),
        id: dom.getViewportId(scope),
        "data-orientation": prop("orientation"),
        "data-dragging": dataAttr(isDragging),
        dir: prop("dir"),
        "aria-live": isPlaying ? "off" : "polite",
        // A tab stop for the arrow keys, unless a control in the slides already is one
        tabIndex: context.get("hasTabbables") ? -1 : 0,
        onFocus(event) {
          const target = getEventTarget<HTMLElement>(event)
          if (!contains(event.currentTarget, target)) return
          send({ type: "VIEWPORT.FOCUS" })

          // Tab can reach a slide out of view. A press can't move the page, or its click would miss
          if (!isFocusVisible()) return
          const slide = dom.getClosestItemEl(scope, target)
          if (!slide) return

          const index = Number(slide.dataset.index)
          if (getItemState({ index }).inView) return

          send({ type: "INDEX.SET", index, src: "keyboard", instant: true })
        },
        onBlur(event) {
          if (contains(event.currentTarget, event.relatedTarget)) return
          send({ type: "VIEWPORT.BLUR" })
        },
        onMouseDown(event) {
          if (event.defaultPrevented) return
          if (!prop("allowMouseDrag")) return
          if (!isLeftClick(event)) return

          const target = getEventTarget<HTMLElement>(event)
          if (isFocusable(target) && target !== event.currentTarget) return

          event.preventDefault()
          send({ type: "DRAGGING.START", point: getEventPoint(event) })
        },
        onWheel(event) {
          // In RTL, the next page is on the left
          const deltaX = computed("isRtl") ? -event.deltaX : event.deltaX
          const delta = horizontal ? deltaX : event.deltaY
          if (delta < 0 && !canScrollPrevious) return
          if (delta > 0 && !canScrollNext) return
          send({ type: "USER.SCROLL" })
        },
        onTouchStart() {
          send({ type: "USER.SCROLL" })
        },
        style: {
          display: autoSize ? "flex" : "grid",
          gap: "var(--slide-spacing)",
          scrollSnapType: isDragging || isSettling ? "none" : [horizontal ? "x" : "y", prop("snapType")].join(" "),
          gridAutoFlow: horizontal ? "column" : "row",
          scrollbarWidth: "none",
          overscrollBehaviorX: "contain",
          [horizontal ? "gridAutoColumns" : "gridAutoRows"]: autoSize ? undefined : "var(--slide-item-size)",
          [horizontal ? "overflowX" : "overflowY"]: "auto",
        },
      })
    },

    getItemState,
    getItemProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.item.attrs(scope.id),
        id: dom.getItemId(scope, props.index),
        dir: prop("dir"),
        role: "group",
        "data-index": props.index,
        "data-inview": dataAttr(itemState.inView),
        "aria-roledescription": "slide",
        "data-orientation": prop("orientation"),
        "aria-label": translations.item(props.index, prop("count")),
        "aria-hidden": ariaAttr(!itemState.inView),
        style: getItemStyle(props),
      })
    },

    getItemCloneProps(props) {
      return normalize.element({
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        "data-index": props.index,
        "data-clone": "",
        "data-orientation": prop("orientation"),
        "aria-hidden": true,
        style: getItemStyle(props),
      })
    },

    getClones(props) {
      if (!prop("loop") || !context.get("mounted")) return []
      const count = prop("count")
      const size = getCloneCount({ count, slidesPerPage, perMove })
      const indexes = Array.from({ length: size }, (_, i) => i)
      return props.type === "before" ? indexes.map((i) => count - size + i) : indexes
    },

    getControlProps() {
      return normalize.element({
        ...parts.control.attrs(scope.id),
        "data-orientation": prop("orientation"),
      })
    },

    getPreviousTriggerProps() {
      return normalize.button({
        ...parts.previousTrigger.attrs(scope.id),
        id: dom.getPreviousTriggerId(scope),
        type: "button",
        // Focusable at the ends, so paging with the keyboard never drops focus
        "aria-disabled": ariaAttr(!canScrollPrevious),
        "data-disabled": dataAttr(!canScrollPrevious),
        dir: prop("dir"),
        "aria-label": translations.previousTrigger,
        "data-orientation": prop("orientation"),
        "aria-controls": dom.getViewportId(scope),
        onClick(event) {
          if (event.defaultPrevented || !canScrollPrevious) return
          send({ type: "PAGE.PREV", src: "trigger-click" })
        },
      })
    },

    getNextTriggerProps() {
      return normalize.button({
        ...parts.nextTrigger.attrs(scope.id),
        dir: prop("dir"),
        id: dom.getNextTriggerId(scope),
        type: "button",
        "aria-label": translations.nextTrigger,
        "data-orientation": prop("orientation"),
        "aria-controls": dom.getViewportId(scope),
        "aria-disabled": ariaAttr(!canScrollNext),
        "data-disabled": dataAttr(!canScrollNext),
        onClick(event) {
          if (event.defaultPrevented || !canScrollNext) return
          send({ type: "PAGE.NEXT", src: "trigger-click" })
        },
      })
    },

    getIndicatorGroupProps() {
      return normalize.element({
        ...parts.indicatorGroup.attrs(scope.id),
        dir: prop("dir"),
        "data-orientation": prop("orientation"),
        onKeyDown(event) {
          if (event.defaultPrevented) return
          const src = "keyboard"
          const keyMap: EventKeyMap = {
            ArrowDown(event) {
              if (horizontal) return
              send({ type: "PAGE.NEXT", src, focusIndicator: true })
              event.preventDefault()
            },
            ArrowUp(event) {
              if (horizontal) return
              send({ type: "PAGE.PREV", src, focusIndicator: true })
              event.preventDefault()
            },
            ArrowRight(event) {
              if (!horizontal) return
              send({ type: "PAGE.NEXT", src, focusIndicator: true })
              event.preventDefault()
            },
            ArrowLeft(event) {
              if (!horizontal) return
              send({ type: "PAGE.PREV", src, focusIndicator: true })
              event.preventDefault()
            },
            Home(event) {
              send({ type: "PAGE.SET", index: 0, src, focusIndicator: true })
              event.preventDefault()
            },
            End(event) {
              send({ type: "PAGE.SET", index: pageSnapPoints.length - 1, src, focusIndicator: true })
              event.preventDefault()
            },
          }

          const key = getEventKey(event, {
            dir: prop("dir"),
            orientation: prop("orientation"),
          })

          const exec = keyMap[key]
          exec?.(event)
        },
      })
    },

    getIndicatorState,
    getIndicatorProps(props) {
      const indicatorState = getIndicatorState(props)
      return normalize.button({
        ...parts.indicator.attrs(scope.id),
        dir: prop("dir"),
        type: "button",
        "data-orientation": prop("orientation"),
        "data-index": props.index,
        "data-readonly": dataAttr(indicatorState.readOnly),
        "data-current": dataAttr(indicatorState.current),
        "aria-label": translations.indicator(props.index),
        onClick(event) {
          if (event.defaultPrevented) return
          if (indicatorState.readOnly) return
          send({ type: "PAGE.SET", index: props.index, src: "indicator-click", focusIndicator: true })
        },
      })
    },

    getAutoplayTriggerProps() {
      return normalize.button({
        ...parts.autoplayTrigger.attrs(scope.id),
        type: "button",
        "data-orientation": prop("orientation"),
        "data-pressed": dataAttr(isPlaying),
        "aria-label": isPlaying ? translations.autoplayStop : translations.autoplayStart,
        onClick(event) {
          if (event.defaultPrevented) return
          send({ type: isPlaying ? "AUTOPLAY.PAUSE" : "AUTOPLAY.START", src: "toggle" })
        },
      })
    },

    getProgressTextProps() {
      return normalize.element({
        ...parts.progressText.attrs(scope.id),
      })
    },
  }
}
