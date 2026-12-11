import { createMachine } from "@zag-js/core"
import { AnimationFrame } from "@zag-js/dom-query"
import { resizeObserverContentBox } from "@zag-js/dom-query/observe"
import { dom } from "./marquee.dom"
import { calculateDuration } from "./marquee.utils"
import type { DimensionSnapshot, MarqueeSchema } from "./marquee.types"

export const machine = createMachine<MarqueeSchema>({
  props({ props }) {
    return {
      dir: "ltr",
      side: "start",
      speed: 50,
      delay: 0,
      loopCount: 0,
      spacing: "1rem",
      autoFill: false,
      pauseOnInteraction: false,
      reverse: false,
      defaultPlaying: true,
      ...props,
    }
  },

  context({ prop, bindable }) {
    return {
      playing: bindable<boolean>(() => ({
        value: prop("playing"),
        defaultValue: prop("defaultPlaying"),
        onChange(playing) {
          prop("onPlayingChange")?.({ playing })
        },
      })),
      hovered: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      focused: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      duration: bindable<number>(() => ({
        defaultValue: 2000 / Math.max(0.001, prop("speed")),
      })),
      dimensions: bindable<DimensionSnapshot | undefined>(() => ({
        defaultValue: undefined,
        isEqual: (a, b) => a?.rootSize === b?.rootSize && a?.contentSize === b?.contentSize,
      })),
    }
  },

  initialState() {
    return "idle"
  },

  computed: {
    orientation: ({ prop }) => {
      const side = prop("side")
      return side === "top" || side === "bottom" ? "vertical" : "horizontal"
    },
    isVertical: ({ prop }) => {
      const side = prop("side")
      return side === "top" || side === "bottom"
    },
    multiplier: ({ context, prop }) => {
      if (!prop("autoFill")) return 1
      const dimensions = context.get("dimensions")
      if (!dimensions) return 1

      const { rootSize, contentSize } = dimensions
      if (contentSize === 0) return 1

      return contentSize < rootSize ? Math.ceil(rootSize / contentSize) : 1
    },
  },

  watch({ track, action, prop, context }) {
    track([() => context.get("dimensions")?.contentSize], () => {
      action(["recalculateDuration"])
    })

    // Restart animation when speed changes (for immediate feedback)
    track([() => prop("speed")], () => {
      action(["recalculateDuration", "restartAnimation"])
    })

    // Recalculate on spacing/side changes (takes effect next iteration)
    track([() => prop("spacing"), () => prop("side")], () => {
      action(["recalculateDuration"])
    })
  },

  on: {
    "PLAYBACK.PLAY": {
      actions: ["play"],
    },
    "PLAYBACK.PAUSE": {
      actions: ["pause"],
    },
    "PLAYBACK.TOGGLE": {
      actions: ["togglePlaying"],
    },
    "ANIMATION.RESTART": {
      actions: ["restartAnimation"],
    },
    "POINTER.ENTER": {
      actions: ["setHovered"],
    },
    "POINTER.LEAVE": {
      actions: ["clearHovered"],
    },
    "FOCUS.ENTER": {
      actions: ["setFocused"],
    },
    "FOCUS.LEAVE": {
      actions: ["clearFocused"],
    },
  },

  effects: ["trackDimensions"],

  states: {
    idle: {},
  },

  implementations: {
    actions: {
      play({ context }) {
        context.set("playing", true)
      },
      pause({ context }) {
        context.set("playing", false)
      },
      togglePlaying({ context }) {
        context.set("playing", (prev) => !prev)
      },
      setHovered({ context }) {
        context.set("hovered", true)
      },
      clearHovered({ context }) {
        context.set("hovered", false)
      },
      setFocused({ context }) {
        context.set("focused", true)
      },
      clearFocused({ context }) {
        context.set("focused", false)
      },
      restartAnimation({ scope }) {
        const viewportEl = dom.getViewportEl(scope)
        if (!viewportEl) return

        // Query all content elements (original + clones)
        const contentElements = viewportEl.querySelectorAll<HTMLDivElement>("[data-marquee-content]")

        contentElements.forEach((el) => {
          // Remove animation
          el.style.animation = "none"
          // Force reflow
          el.offsetHeight
          // Restore animation (browser applies CSS rules)
          el.style.animation = ""
        })
      },
      recalculateDuration({ context, prop }) {
        const dimensions = context.get("dimensions")
        if (!dimensions) return
        context.set("duration", calculateDuration(dimensions.contentSize, prop("speed")))
      },
    },

    effects: {
      trackDimensions({ scope, computed, context }) {
        const rootEl = dom.getRootEl(scope)
        const contentEl = dom.getContentEl(scope, 0)
        if (!rootEl || !contentEl) return

        const measure = () => {
          const rootSize = computed("isVertical") ? rootEl.clientHeight : rootEl.clientWidth
          const contentSize = computed("isVertical") ? contentEl.clientHeight : contentEl.clientWidth
          if (rootSize === 0 || contentSize === 0) return
          context.set("dimensions", { rootSize, contentSize })
        }

        // Measure at most once per frame
        const frame = AnimationFrame.create()
        const onResize = () => {
          if (!frame.isActive()) frame.request(measure)
        }

        const stopObserving = [
          resizeObserverContentBox.observe(rootEl, onResize),
          resizeObserverContentBox.observe(contentEl, onResize),
        ]

        measure()

        return () => {
          stopObserving.forEach((stop) => stop())
          frame.cancel()
        }
      },
    },
  },
})
