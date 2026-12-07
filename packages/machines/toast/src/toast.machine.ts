import { setup } from "@zag-js/core"
import { addDomEvent, AnimationFrame, AnimationFrameTimeout, contains, raf } from "@zag-js/dom-query"
import { isDismissSwipe, trackSwipe } from "@zag-js/dom-query/swipe"
import { callAll } from "@zag-js/utils/functions"
import { ensureProps, warn } from "@zag-js/utils/guard"
import * as dom from "./toast.dom"
import type { ToastLayout, ToastSchema } from "./toast.types"
import { getDefaultSwipeDirections, getToastDuration, isTwoWay, removeHeight, setHeight } from "./toast.utils"

const { guards, createMachine, choose } = setup<ToastSchema>()
const { not, and } = guards

export const machine = createMachine({
  props({ props }) {
    ensureProps(props, ["id", "type", "parent", "removeDelay"], "toast")
    return {
      closable: true,
      ...props,
      duration: getToastDuration(props.duration, props.type!),
    }
  },

  initialState({ prop }) {
    if (prop("message") === "DISMISS") return "dismissing"

    const persist = prop("type") === "loading" || prop("duration") === Infinity || prop("paused")
    return persist ? "visible:persist" : "visible"
  },

  context({ prop, bindable }) {
    return {
      remainingTime: bindable<number>(() => ({
        defaultValue: getToastDuration(prop("duration"), prop("type")),
      })),
      createdAt: bindable<number>(() => ({
        defaultValue: Date.now(),
      })),
      mounted: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      initialHeight: bindable<number>(() => ({
        defaultValue: 0,
      })),
      rendered: bindable<{ title: boolean; description: boolean }>(() => ({
        defaultValue: { title: true, description: true },
      })),
      swipeOffset: bindable(() => ({
        defaultValue: { x: 0, y: 0 },
      })),
      swipeDirection: bindable<ToastSchema["context"]["swipeDirection"]>(() => ({
        defaultValue: null,
      })),
      layoutAtDismiss: bindable<ToastLayout | null>(() => ({
        defaultValue: null,
      })),
    }
  },

  refs() {
    return {
      closeTimerStartTime: Date.now(),
      lastCloseStartTimerStartTime: 0,
      swipeStart: null,
      mountFrame: AnimationFrame.create(),
    }
  },

  computed: {
    zIndex: ({ prop }) => {
      const toasts = prop("parent").context.get("toasts")
      const index = toasts.findIndex((toast) => toast.id === prop("id"))
      return toasts.length - index
    },
    height: ({ prop, context }) => {
      const layoutAtDismiss = context.get("layoutAtDismiss")
      if (layoutAtDismiss) return layoutAtDismiss.height
      const heights = prop("parent").context.get("heights")
      const height = heights.find((height) => height.id === prop("id"))
      return height?.height ?? 0
    },
    heightIndex: ({ prop }) => {
      const heights = prop("parent").context.get("heights")
      return heights.findIndex((height) => height.id === prop("id"))
    },
    frontmost: ({ prop }) => prop("index") === 0,
    heightBefore: ({ prop }) => {
      const heights = prop("parent").context.get("heights")
      const heightIndex = heights.findIndex((height) => height.id === prop("id"))
      return heights.reduce((prev, curr, reducerIndex) => {
        if (reducerIndex >= heightIndex) return prev
        return prev + curr.height
      }, 0)
    },
    offset: ({ prop, context, computed }) => {
      const layoutAtDismiss = context.get("layoutAtDismiss")
      if (layoutAtDismiss) return layoutAtDismiss.offset
      const heightIndex = computed("heightIndex")
      if (heightIndex === -1) return 0
      const { gap } = prop("parent").prop("store").attrs
      return heightIndex * gap + computed("heightBefore")
    },
    shouldPersist: ({ prop }) => prop("type") === "loading" || prop("duration") === Infinity,
    swipeDirections: ({ prop }) =>
      prop("swipeDirections") ?? getDefaultSwipeDirections(prop("parent").computed("placement"), prop("dir")),
  },

  watch({ track, prop, send }) {
    track([() => prop("message")], () => {
      const message = prop("message")
      if (message) send({ type: message, src: "programmatic" })
    })

    track([() => prop("paused")], () => {
      send({ type: prop("paused") ? "PAUSE" : "RESUME" })
    })

    track([() => prop("type"), () => prop("duration")], () => {
      send({ type: "UPDATE" })
    })
  },

  on: {
    UPDATE: [
      {
        guard: and("isVisible", "shouldPause"),
        target: "visible:persist",
        actions: ["resetCloseTimer"],
      },
      {
        guard: "isVisible",
        target: "visible:updating",
        actions: ["resetCloseTimer"],
      },
    ],
  },

  // A toast that starts out dismissing never joins the stack
  entry: choose([
    {
      guard: "isVisible",
      actions: ["setMounted", "measureHeight", "invokeOnVisible"],
    },
    {
      actions: ["setMounted", "invokeOnVisible"],
    },
  ]),

  exit: ["cancelMountFrame"],

  effects: ["trackContent"],

  states: {
    "visible:updating": {
      tags: ["visible", "updating"],
      effects: ["waitForNextTick"],
      on: {
        DISMISS: {
          target: "dismissing",
        },
        PAUSE: {
          target: "visible:persist",
        },
        SHOW: {
          target: "visible",
        },
      },
    },

    "visible:persist": {
      tags: ["visible", "paused"],
      on: {
        RESUME: {
          guard: not("shouldPause"),
          target: "visible",
          actions: ["setCloseTimer"],
        },
        DISMISS: {
          target: "dismissing",
        },
        "SWIPE.START": {
          guard: "canSwipe",
          target: "visible:swiping",
          actions: ["setSwipeStart"],
        },
      },
    },

    visible: {
      tags: ["visible"],
      effects: ["waitForDuration"],
      on: {
        DISMISS: {
          target: "dismissing",
        },
        PAUSE: {
          target: "visible:persist",
          actions: ["syncRemainingTime"],
        },
        "SWIPE.START": {
          guard: "canSwipe",
          target: "visible:swiping",
          actions: ["syncRemainingTime", "setSwipeStart"],
        },
      },
    },

    "visible:swiping": {
      tags: ["visible", "paused"],
      entry: ["pauseGroup"],
      exit: ["resumeGroup"],
      effects: ["trackSwipe"],
      on: {
        "SWIPE.MOVE": {
          actions: ["setSwipeOffset"],
        },
        "SWIPE.END": [
          {
            guard: "isSwipeDismiss",
            target: "dismissing",
            actions: ["setSwipeDirection"],
          },
          {
            guard: "shouldPause",
            target: "visible:persist",
            actions: ["resetSwipe"],
          },
          {
            target: "visible",
            actions: ["resetSwipe", "setCloseTimer"],
          },
        ],
        "SWIPE.CANCEL": [
          {
            guard: "shouldPause",
            target: "visible:persist",
            actions: ["resetSwipe"],
          },
          {
            target: "visible",
            actions: ["resetSwipe", "setCloseTimer"],
          },
        ],
        DISMISS: {
          target: "dismissing",
          actions: ["resetSwipe"],
        },
        // Stay in the gesture; the timer restarts on release
        UPDATE: {
          actions: ["resetCloseTimer"],
        },
      },
    },

    dismissing: {
      // Leave the stack now, so the others close the gap while this one exits from where it was
      entry: ["setLayoutAtDismiss", "removeHeight", "notifyParentOfDismiss", "invokeOnDismiss"],
      effects: ["waitForRemoveDelay"],
      on: {
        REMOVE: {
          target: "unmounted",
          actions: ["notifyParentToRemove"],
        },
      },
    },

    unmounted: {
      entry: ["invokeOnUnmount"],
    },
  },

  implementations: {
    effects: {
      waitForRemoveDelay({ prop, send }) {
        const timeout = AnimationFrameTimeout.create()
        timeout.start(prop("removeDelay"), () => send({ type: "REMOVE", src: "timer" }))
        return timeout.cancel
      },

      waitForDuration({ send, context, computed }) {
        if (computed("shouldPersist")) return
        const timeout = AnimationFrameTimeout.create()
        timeout.start(context.get("remainingTime"), () => send({ type: "DISMISS", src: "timer" }))
        return timeout.cancel
      },

      waitForNextTick({ send }) {
        return raf(() => send({ type: "SHOW", src: "timer" }))
      },

      trackContent({ scope, prop, context, state }) {
        return raf(() => {
          const rootEl = dom.getRootEl(scope)
          if (!rootEl) return

          const syncHeight = () => {
            // A closing toast must not re-add its height after it's removed
            if (!state.hasTag("visible") || !rootEl.isConnected) return
            const height = measureLayoutHeight(rootEl)
            setHeight(prop("parent"), { id: prop("id"), height })
          }

          const syncRenderedElements = () => {
            context.set("rendered", {
              title: !!dom.getTitleEl(scope),
              description: !!dom.getDescriptionEl(scope),
            })
          }

          syncRenderedElements()

          const contentEl = dom.getContentEl(scope)
          if (!contentEl) {
            warn(
              "[zag-js/toast] Render the content part (`api.getContentProps()`) so the toast height follows its content.",
            )
            return
          }

          return dom.observeContent(contentEl, {
            onChange: syncHeight,
            onMutate: syncRenderedElements,
          })
        })
      },

      trackSwipe({ scope, refs, send, computed }) {
        const rootEl = dom.getRootEl(scope)
        const start = refs.get("swipeStart")
        if (!rootEl || !start) return

        const directions = computed("swipeDirections")

        return callAll(
          trackSwipe(scope.getDoc(), {
            startPoint: start.point,
            pointerId: start.pointerId,
            capture: rootEl,
            threshold: 1,
            directions,
            onMove({ offset, direction }) {
              send({ type: "SWIPE.MOVE", offset, direction })
            },
            onEnd({ direction, displacement, furthest, velocity, cancelled }) {
              if (cancelled) return send({ type: "SWIPE.CANCEL" })
              const dismiss =
                direction != null &&
                isDismissSwipe({
                  displacement,
                  furthest,
                  velocity,
                  // on a two-way axis, pulling back may be a swipe the other way
                  pullBack: isTwoWay(directions, direction) ? Infinity : undefined,
                })
              send({ type: "SWIPE.END", direction: dismiss ? direction : null })
            },
          }),
          // `preventDefault` on pointermove doesn't stop iOS from scrolling the page
          addDomEvent(rootEl, "touchmove", (event) => event.preventDefault(), { passive: false }),
        )
      },
    },

    guards: {
      isVisible: ({ state }) => state.hasTag("visible"),
      shouldPause: ({ computed, prop }) => computed("shouldPersist") || !!prop("paused"),
      canSwipe: ({ computed }) => computed("swipeDirections").length > 0,
      isSwipeDismiss: ({ event }) => event.direction != null,
    },

    actions: {
      setSwipeStart({ refs, event }) {
        refs.set("swipeStart", { point: event.point, pointerId: event.pointerId })
      },

      setSwipeOffset({ context, event }) {
        context.set("swipeOffset", event.offset)
        context.set("swipeDirection", event.direction)
      },

      setSwipeDirection({ context, event }) {
        context.set("swipeDirection", event.direction)
      },

      resetSwipe({ context, refs }) {
        context.set("swipeOffset", { x: 0, y: 0 })
        context.set("swipeDirection", null)
        refs.set("swipeStart", null)
      },

      // Keep the other toasts from expiring and shifting under the pointer
      pauseGroup({ prop }) {
        prop("parent").send({ type: "TOAST.PAUSE" })
      },

      resumeGroup({ prop }) {
        prop("parent").send({ type: "TOAST.SWIPE_END" })
      },

      setMounted({ context, refs }) {
        refs.get("mountFrame").request(() => {
          context.set("mounted", true)
        })
      },

      cancelMountFrame({ refs }) {
        refs.get("mountFrame").cancel()
      },

      measureHeight({ scope, prop, context }) {
        queueMicrotask(() => {
          const rootEl = dom.getRootEl(scope)
          if (!rootEl) return

          const height = measureLayoutHeight(rootEl)
          context.set("initialHeight", height)

          const item = { id: prop("id"), height }
          setHeight(prop("parent"), item)
        })
      },

      setLayoutAtDismiss({ context, computed }) {
        context.set("layoutAtDismiss", { offset: computed("offset"), height: computed("height") })
      },

      removeHeight({ prop }) {
        removeHeight(prop("parent"), prop("id"))
      },

      setCloseTimer({ refs }) {
        refs.set("closeTimerStartTime", Date.now())
      },

      resetCloseTimer({ context, refs, prop }) {
        refs.set("closeTimerStartTime", Date.now())
        context.set("remainingTime", getToastDuration(prop("duration"), prop("type")))
      },

      syncRemainingTime({ context, refs }) {
        context.set("remainingTime", (prev) => {
          const closeTimerStartTime = refs.get("closeTimerStartTime")
          const elapsedTime = Date.now() - closeTimerStartTime
          refs.set("lastCloseStartTimerStartTime", Date.now())
          return prev - elapsedTime
        })
      },

      notifyParentToRemove({ prop }) {
        const parent = prop("parent")
        parent.send({ type: "TOAST.REMOVE", id: prop("id") })
      },
      notifyParentOfDismiss({ prop, scope }) {
        const activeEl = scope.getActiveElement()
        if (!contains(dom.getRootEl(scope), activeEl)) return
        const focusVisible = !!activeEl?.matches(":focus-visible")
        prop("parent").send({ type: "TOAST.DISMISS", focusVisible })
      },
      invokeOnDismiss({ prop, event }) {
        prop("parent").prop("store").dismiss(prop("id"))
        prop("onStatusChange")?.({ status: "dismissing", src: event.src })
      },
      invokeOnUnmount({ prop }) {
        prop("onStatusChange")?.({ status: "unmounted" })
      },
      invokeOnVisible({ prop }) {
        prop("onStatusChange")?.({ status: "visible" })
      },
    },
  },
})

function measureLayoutHeight(el: HTMLElement): number {
  // `offsetHeight` reports the layout height and ignores the `scale` transform applied
  // to sibling toasts in overlap mode (unlike `getBoundingClientRect().height`).
  const prevHeight = el.style.height
  el.style.height = "auto"
  const height = el.offsetHeight
  el.style.height = prevHeight
  return height
}
