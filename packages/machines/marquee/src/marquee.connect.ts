import { dataAttr, getEventTarget } from "@zag-js/dom-query"
import type { NormalizeProps, PropTypes, Required } from "@zag-js/types"
import { mergeWithDefault } from "@zag-js/utils/object"
import { parts } from "./marquee.anatomy"
import { dom } from "./marquee.dom"
import type {
  ContentProps,
  ContentState,
  IntlTranslations,
  MarqueeApi,
  MarqueeService,
  RootState,
} from "./marquee.types"
import { getEdgePositionStyles, getMarqueeTranslate } from "./marquee.utils"

const defaultTranslations: Required<IntlTranslations> = {
  root: "Marquee content",
}

export function connect<T extends PropTypes>(service: MarqueeService, normalize: NormalizeProps<T>): MarqueeApi<T> {
  const { scope, send, context, computed, prop } = service
  const translations = mergeWithDefault(defaultTranslations, prop("translations"))

  const side = prop("side")

  const playing = context.get("playing")
  const paused = !playing || context.get("hovered") || context.get("focused")
  const duration = context.get("duration")

  const orientation = computed("orientation")
  const multiplier = computed("multiplier")
  const isVertical = computed("isVertical")

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return { playing, paused, orientation }
  }

  function getContentState(props: ContentProps): ContentState {
    return { ...getRootState(), clone: props.index > 0 }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    playing,
    paused,
    orientation,
    side,
    multiplier,
    contentCount: multiplier + 1,

    play() {
      send({ type: "PLAYBACK.PLAY" })
    },

    pause() {
      send({ type: "PLAYBACK.PAUSE" })
    },

    togglePlaying() {
      send({ type: "PLAYBACK.TOGGLE" })
    },

    restart() {
      send({ type: "ANIMATION.RESTART" })
    },

    getRootState,
    getRootProps() {
      const dir = prop("dir")
      const rootState = getRootState()

      return normalize.element({
        ...parts.root.attrs(scope.id),
        dir,
        role: "region",
        "aria-roledescription": "marquee",
        "aria-live": "off",
        "aria-label": translations.root,
        "data-state": rootState.paused ? "paused" : "idle",
        "data-orientation": rootState.orientation,
        "data-playing": dataAttr(rootState.playing),
        "data-paused": dataAttr(rootState.paused),
        onMouseEnter: prop("pauseOnInteraction") ? () => send({ type: "POINTER.ENTER" }) : undefined,
        onMouseLeave: prop("pauseOnInteraction") ? () => send({ type: "POINTER.LEAVE" }) : undefined,
        onFocus: prop("pauseOnInteraction")
          ? (event) => {
              // Pause when any child receives focus (prevents disorienting moving focus)
              if (getEventTarget(event) !== event.currentTarget) {
                send({ type: "FOCUS.ENTER" })
              }
            }
          : undefined,
        onBlur: prop("pauseOnInteraction")
          ? (event) => {
              // Resume only when focus leaves marquee entirely
              if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                send({ type: "FOCUS.LEAVE" })
              }
            }
          : undefined,
        style: {
          display: "flex",
          flexDirection: rootState.orientation === "vertical" ? "column" : "row",
          position: "relative",
          // Essential for clipping scrolling content
          overflow: "hidden",
          // CSS containment for performance - prevents layout recalculation of parent elements
          contain: "layout style paint",
          "--marquee-duration": `${duration}s`,
          "--marquee-spacing": prop("spacing"),
          "--marquee-delay": `${prop("delay")}s`,
          "--marquee-loop-count": prop("loopCount") === 0 ? "infinite" : prop("loopCount").toString(),
          "--marquee-translate": getMarqueeTranslate({ side, dir }),
        },
      })
    },

    getViewportProps() {
      return normalize.element({
        ...parts.viewport.attrs(scope.id),
        "data-orientation": orientation,
        "data-side": side,
        onAnimationIteration(event) {
          // Only fire for first content element (not clones)
          if (event.target === dom.getContentEl(scope, 0)) {
            prop("onLoopComplete")?.()
          }
        },
        onAnimationEnd(event) {
          // Only fire for first content element (not clones)
          if (event.target === dom.getContentEl(scope, 0)) {
            prop("onComplete")?.()
          }
        },
        style: {
          display: "flex",
          [isVertical ? "height" : "width"]: "100%",
          // For bottom/end sides, reverse flex direction so clones appear on the correct side
          flexDirection:
            orientation === "vertical"
              ? side === "bottom"
                ? "column-reverse"
                : "column"
              : side === "end"
                ? "row-reverse"
                : "row",
        },
      })
    },

    getContentState,
    getContentProps(props) {
      const { index } = props
      const contentState = getContentState(props)
      const { clone } = contentState
      return normalize.element({
        ...parts.content.attrs(scope.id),
        id: dom.getContentId(scope, index),
        dir: prop("dir"),
        "data-index": index,
        "data-orientation": contentState.orientation,
        "data-side": side,
        "data-reverse": prop("reverse") ? "" : undefined,
        "data-clone": dataAttr(clone),
        "data-paused": dataAttr(contentState.paused),
        role: clone ? "presentation" : undefined,
        "aria-hidden": clone ? true : undefined,
        inert: clone ? true : undefined,
        style: {
          // Essential layout for marquee content
          display: "flex",
          flexDirection: contentState.orientation === "vertical" ? "column" : "row",
          flexShrink: 0,
          // Force compositor layer to prevent flicker during animation reset
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          willChange: contentState.paused ? "auto" : "transform",
          transform: "translateZ(0)",
          [isVertical ? "minWidth" : "minHeight"]: "auto",
          // Prevent subpixel rendering issues that cause flicker in Firefox
          contain: "paint",
        },
      })
    },

    getEdgeProps(props) {
      const { side } = props
      const dir = prop("dir")

      return normalize.element({
        ...parts.edge.attrs(scope.id),
        dir,
        "data-side": side,
        "data-orientation": orientation,
        style: {
          pointerEvents: "none",
          position: "absolute",
          ...getEdgePositionStyles({ side, dir }),
        },
      })
    },

    getItemProps() {
      return normalize.element({
        ...parts.item.attrs(scope.id),
        dir: prop("dir"),
        style: {
          [isVertical ? "marginBlock" : "marginInline"]: "calc(var(--marquee-spacing) / 2)",
        },
      })
    },
  }
}
