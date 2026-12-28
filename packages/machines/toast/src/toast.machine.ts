import { setup } from "@zag-js/core"
import { contains, raf } from "@zag-js/dom-query"
import { ensureProps, setRafTimeout } from "@zag-js/utils"
import * as dom from "./toast.dom"
import type { ToastLayout, ToastSchema } from "./toast.types"
import { getToastDuration, removeHeight, setHeight } from "./toast.utils"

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
      layoutAtDismiss: bindable<ToastLayout | null>(() => ({
        defaultValue: null,
      })),
    }
  },

  refs() {
    return {
      closeTimerStartTime: Date.now(),
      lastCloseStartTimerStartTime: 0,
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
  },

  watch({ track, prop, send }) {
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
    MEASURE: {
      guard: "isVisible",
      actions: ["measureHeight"],
    },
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

  effects: ["trackContent", "trackStoreDismiss"],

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
      // Taken from the store as it happens: a prop watch runs inside a framework effect, where Svelte can't flush sync writes
      trackStoreDismiss({ prop, send }) {
        return prop("parent")
          .prop("store")
          .subscribe((toast) => {
            if (toast.id !== prop("id") || toast.message !== "DISMISS") return
            send({ type: "DISMISS", src: "programmatic" })
          })
      },

      waitForRemoveDelay({ prop, send }) {
        return setRafTimeout(() => {
          send({ type: "REMOVE", src: "timer" })
        }, prop("removeDelay"))
      },

      waitForDuration({ send, context, computed }) {
        if (computed("shouldPersist")) return
        return setRafTimeout(() => {
          send({ type: "DISMISS", src: "timer" })
        }, context.get("remainingTime"))
      },

      waitForNextTick({ send }) {
        return setRafTimeout(() => {
          send({ type: "SHOW", src: "timer" })
        }, 0)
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
            const title = !!dom.getTitleEl(scope)
            const description = !!dom.getDescriptionEl(scope)
            // Keep the same object when nothing changed, or the render it causes would be seen as another mutation
            context.set("rendered", (prev) =>
              prev.title === title && prev.description === description ? prev : { title, description },
            )
          }

          syncRenderedElements()

          return dom.observeContent(rootEl, {
            filter: (el) => !el.hasAttribute("data-ghost"),
            onChange: syncHeight,
            onMutate: syncRenderedElements,
          })
        })
      },
    },

    guards: {
      isVisible: ({ state }) => state.hasTag("visible"),
      shouldPause: ({ computed, prop }) => computed("shouldPersist") || !!prop("paused"),
    },

    actions: {
      setMounted({ context }) {
        raf(() => {
          context.set("mounted", true)
        })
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
