import { createMachine, type Params } from "@zag-js/core"
import {
  addDomEvent,
  AnimationFrame,
  getComputedStyle,
  getEventTarget,
  nextTick,
  raf,
  setAttribute,
  setStyle,
  Timeout,
} from "@zag-js/dom-query"
import { createSharedMutationObserver } from "@zag-js/dom-query/observe"
import { getTabbables } from "@zag-js/dom-query/tabbable"
import * as dom from "./collapsible.dom"
import type { CollapsibleSchema, OpenChangeReason } from "./collapsible.types"

const contentObserver = /* @__PURE__ */ createSharedMutationObserver({ childList: true, subtree: true })

export const machine = createMachine<CollapsibleSchema>({
  initialState({ prop }) {
    const open = prop("open") || prop("defaultOpen")
    return open ? "open" : "closed"
  },

  context({ bindable }) {
    return {
      size: bindable(() => ({
        defaultValue: { height: 0, width: 0 },
        sync: true,
      })),
      initial: bindable(() => ({
        defaultValue: false,
      })),
    }
  },

  refs() {
    return {
      cleanup: undefined,
      stylesRef: undefined,
      revealedByFind: false,
    }
  },

  watch({ track, prop, action }) {
    track([() => prop("open")], () => {
      action(["setInitial", "computeSize", "toggleVisibility"])
    })
  },

  entry: ["measureSizeOnMount"],

  exit: ["cleanupNode"],

  states: {
    closed: {
      effects: ["trackTabbableElements", "trackBeforeMatch"],
      on: {
        "CONTROLLED.OPEN": {
          target: "open",
        },
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setInitial", "computeSize", "invokeOnOpen"],
          },
        ],
      },
    },

    closing: {
      effects: ["trackExitAnimation"],
      on: {
        "CONTROLLED.CLOSE": {
          target: "closed",
        },
        "CONTROLLED.OPEN": {
          target: "open",
        },
        OPEN: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnOpen"],
          },
          {
            target: "open",
            actions: ["setInitial", "invokeOnOpen"],
          },
        ],
        "ANIMATION.END": {
          target: "closed",
          actions: ["invokeOnExitComplete", "clearInitial"],
        },
      },
    },

    open: {
      effects: ["trackEnterAnimation"],
      on: {
        "CONTROLLED.CLOSE": {
          target: "closing",
        },
        CLOSE: [
          {
            guard: "isOpenControlled",
            actions: ["invokeOnClose"],
          },
          {
            target: "closing",
            actions: ["setInitial", "computeSize", "invokeOnClose"],
          },
        ],
        "SIZE.MEASURE": {
          actions: ["measureSize"],
        },
        "ANIMATION.END": {
          actions: ["clearInitial"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isOpenControlled: ({ prop }) => prop("open") != undefined,
    },

    effects: {
      trackEnterAnimation: ({ send, scope }) => {
        let cleanup: VoidFunction | undefined

        const rafCleanup = raf(() => {
          const contentEl = dom.getContentEl(scope)
          if (!contentEl) return

          // if there's no animation, send ANIMATION.END immediately
          const animationName = getComputedStyle(contentEl).animationName
          const hasNoAnimation = !animationName || animationName === "none"

          if (hasNoAnimation) {
            send({ type: "ANIMATION.END" })
            return
          }

          const onEnd = (event: AnimationEvent) => {
            const target = getEventTarget<Element>(event)
            if (target === contentEl) {
              send({ type: "ANIMATION.END" })
            }
          }

          contentEl.addEventListener("animationend", onEnd)

          cleanup = () => {
            contentEl.removeEventListener("animationend", onEnd)
          }
        })

        return () => {
          rafCleanup()
          cleanup?.()
        }
      },

      trackExitAnimation: ({ send, scope }) => {
        let cleanup: VoidFunction | undefined

        const rafCleanup = raf(() => {
          const contentEl = dom.getContentEl(scope)
          if (!contentEl) return

          // if there's no animation, send ANIMATION.END immediately
          const { animationName, animationIterationCount } = getComputedStyle(contentEl)
          const hasNoAnimation = !animationName || animationName === "none"

          // An infinite animation never fires `animationend`
          const isInfinite = animationIterationCount?.split(", ").every((count) => count === "infinite")

          if (hasNoAnimation || isInfinite) {
            send({ type: "ANIMATION.END" })
            return
          }

          const onEnd = (event: AnimationEvent) => {
            const target = getEventTarget<Element>(event)
            if (target === contentEl) {
              send({ type: "ANIMATION.END" })
            }
          }

          // The animation was removed, and no other took its place
          const onCancel = () => {
            if (!hasRunningAnimation(contentEl)) send({ type: "ANIMATION.END" })
          }

          contentEl.addEventListener("animationend", onEnd)

          // One removed before its first frame fires no `animationcancel` on the element
          const animations = getCssAnimations(contentEl)
          animations.forEach((animation) => animation.addEventListener("cancel", onCancel))

          // Both events can be missed, so finish once the animation should be over
          const exitTimeout = Timeout.create()
          const duration = getLongestDuration(animations)
          if (duration > 0) exitTimeout.start(duration + EXIT_BUFFER_MS, () => send({ type: "ANIMATION.END" }))

          const restoreStyles = setStyle(contentEl, {
            animationFillMode: "forwards",
          })
          cleanup = () => {
            exitTimeout.cancel()
            contentEl.removeEventListener("animationend", onEnd)
            animations.forEach((animation) => animation.removeEventListener("cancel", onCancel))
            nextTick(() => restoreStyles())
          }
        })

        return () => {
          rafCleanup()
          cleanup?.()
        }
      },

      trackBeforeMatch: ({ scope, prop, refs, send }) => {
        if (!prop("hiddenUntilFound")) return

        // Some adapters exit `closed` synchronously inside `send`, so check a flag, not timer handles
        let active = true
        const revertTimer = Timeout.create()
        const revertFrame = AnimationFrame.create()

        const frameCleanup = raf(() => {
          const contentEl = dom.getContentEl(scope)
          if (!contentEl) return

          // React renders `hidden` as a boolean
          if (contentEl.hidden) contentEl.setAttribute("hidden", "until-found")

          const onBeforeMatch = () => {
            if (!prop("disabled")) {
              refs.set("revealedByFind", true)
              send({ type: "OPEN", src: "find-in-page" })
            }
            if (!active) return

            // Re-hide if still closed (disabled, or ignored controlled `open`)
            revertTimer.start(0, () => {
              revertFrame.request(() => {
                refs.set("revealedByFind", false)
                contentEl.setAttribute("hidden", "until-found")
              })
            })
          }

          return addDomEvent(contentEl, "beforematch", onBeforeMatch)
        })

        return () => {
          active = false
          frameCleanup()
          revertTimer.cancel()
          revertFrame.cancel()
        }
      },

      trackTabbableElements: ({ scope, prop }) => {
        if (prop("collapsedHeight") == null && prop("collapsedWidth") == null) return
        const contentEl = dom.getContentEl(scope)
        if (!contentEl) return

        const applyInertToTabbables = () => {
          const tabbables = getTabbables(contentEl)
          const restoreAttrs = tabbables.map((tabbable) => setAttribute(tabbable, "inert", ""))
          return () => {
            restoreAttrs.forEach((attr) => attr())
          }
        }

        let restoreInert = applyInertToTabbables()

        const observerCleanup = contentObserver.observe(contentEl, () => {
          restoreInert()
          restoreInert = applyInertToTabbables()
        })

        return () => {
          restoreInert()
          observerCleanup()
        }
      },
    },

    actions: {
      setInitial: ({ context, flush, refs }) => {
        // Find-in-page opens skip the animation
        const animate = !refs.get("revealedByFind")
        refs.set("revealedByFind", false)
        flush(() => {
          context.set("initial", animate)
        })
      },

      clearInitial: ({ context }) => {
        context.set("initial", false)
      },

      cleanupNode: ({ refs }) => {
        refs.get("cleanup")?.()
        refs.set("stylesRef", null)
      },

      measureSizeOnMount: ({ prop, context, scope }) => {
        if (!(prop("open") ?? prop("defaultOpen"))) return
        setMeasuredSize({ context, scope })
      },

      measureSize: setMeasuredSize,

      computeSize: ({ refs, scope, context }) => {
        refs.get("cleanup")?.()

        const rafCleanup = raf(() => {
          const contentEl = dom.getContentEl(scope)
          if (!contentEl) return

          const hidden = contentEl.hidden

          // block any animations/transitions so the element renders at its full dimensions
          contentEl.style.animationName = "none"
          contentEl.style.animationDuration = "0s"
          contentEl.hidden = false

          const rect = contentEl.getBoundingClientRect()

          context.set("size", { height: rect.height, width: rect.width })

          // kick off any animations/transitions that were originally set up if it isn't the initial mount
          if (context.get("initial")) {
            contentEl.style.animationName = ""
            contentEl.style.animationDuration = ""
          }
          contentEl.hidden = hidden
        })

        refs.set("cleanup", rafCleanup)
      },

      invokeOnOpen: ({ prop, event }) => {
        prop("onOpenChange")?.({ open: true, reason: getOpenChangeReason(event) })
      },

      invokeOnClose: ({ prop, event }) => {
        prop("onOpenChange")?.({ open: false, reason: getOpenChangeReason(event) })
      },

      invokeOnExitComplete: ({ prop }) => {
        prop("onExitComplete")?.()
      },

      toggleVisibility: ({ prop, send }) => {
        send({ type: prop("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE" })
      },
    },
  },
})

function getOpenChangeReason(event: CollapsibleSchema["event"]): OpenChangeReason | undefined {
  return "src" in event ? event.src : undefined
}

function setMeasuredSize({ context, scope }: Pick<Params<CollapsibleSchema>, "context" | "scope">) {
  const contentEl = dom.getContentEl(scope)
  if (!contentEl) return
  const { height, width } = contentEl.getBoundingClientRect()
  context.set("size", { height, width })
}

const EXIT_BUFFER_MS = 50

function getCssAnimations(el: HTMLElement) {
  // jsdom has no `getAnimations`
  return el.getAnimations?.().filter((animation) => "animationName" in animation) ?? []
}

function hasRunningAnimation(el: HTMLElement) {
  return getCssAnimations(el).some((animation) => animation.playState === "running")
}

/** How long the longest animation takes in ms, leaving out infinite ones */
function getLongestDuration(animations: Animation[]) {
  const ends = animations.map((animation) => Number(animation.effect?.getComputedTiming().endTime))
  return Math.max(0, ...ends.filter(Number.isFinite))
}
