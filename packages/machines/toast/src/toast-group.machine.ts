import { setup } from "@zag-js/core"
import { trackPersistentLayer } from "@zag-js/dom-query/dismissable"
import { addGlobalEvent, contains, Timeout } from "@zag-js/dom-query"
import { createLiveRegion } from "@zag-js/dom-query/live-region"
import { callAll, uuid } from "@zag-js/utils/functions"
import * as dom from "./toast.dom"
import type { ToastGroupSchema, ToastProps } from "./toast.types"
import { getAnnouncement } from "./toast.utils"

const { guards, createMachine } = setup<ToastGroupSchema>()

// toasts arriving this close together are read as one announcement
const ANNOUNCE_BATCH_MS = 100
const { and } = guards

export const groupMachine = createMachine({
  props({ props }) {
    return {
      dir: "ltr",
      id: uuid(),
      ...props,
      store: props.store!,
    }
  },

  initialState({ prop }) {
    return prop("store").attrs.overlap ? "overlap" : "stack"
  },

  refs() {
    return {
      lastFocusedEl: null,
      isFocusWithin: false,
      isPointerWithin: false,
      isWindowBlurred: false,
      pointerPosition: null,
      layoutSettleCleanup: null,
      dismissableCleanup: undefined,
    }
  },

  context({ bindable }) {
    return {
      toasts: bindable<any[]>(() => ({
        defaultValue: [],
        sync: true,
        hash: (toasts) => toasts.map((t) => t.id).join(","),
      })),
      heights: bindable<any[]>(() => ({
        defaultValue: [],
        sync: true,
        hash: (heights) => heights.map((h) => `${h.id}:${h.height}`).join(","),
      })),
    }
  },

  computed: {
    count: ({ context }) => context.get("toasts").length,
    overlap: ({ prop }) => prop("store").attrs.overlap,
    placement: ({ prop }) => prop("store").attrs.placement,
  },

  effects: ["subscribeToStore", "subscribeToLayout", "trackPageIdle", "trackHotKeyPress", "announceToasts"],

  watch({ track, context, action }) {
    track([() => context.hash("toasts")], () => {
      queueMicrotask(() => {
        action(["removeStaleHeights", "collapsedIfEmpty", "trackPersistentLayer", "resetInteractionIfEmpty"])
      })
    })

    track([() => context.hash("heights")], () => {
      action(["waitForLayoutSettle"])
    })
  },

  exit: ["clearPersistentLayer", "clearLastFocusedEl", "clearLayoutSettle"],

  on: {
    PAUSE_ALL: {
      actions: ["pauseToasts"],
    },
    RESUME_ALL: {
      actions: ["resumeToasts"],
    },
    "DOC.HOTKEY": {
      actions: ["focusRegionEl"],
    },
    "REGION.BLUR": [
      {
        guard: and("isOverlapping", "isPointerOut"),
        target: "overlap",
        actions: ["resumeToasts", "restoreFocusIfPointerOut"],
      },
      {
        guard: "isPointerOut",
        target: "stack",
        actions: ["resumeToasts", "restoreFocusIfPointerOut"],
      },
      {
        actions: ["clearFocusWithin"],
      },
    ],
    "TOAST.DISMISS": {
      actions: ["moveFocusOnDismiss"],
    },
    "TOAST.REMOVE": {
      actions: ["removeToast", "waitForLayoutSettle"],
    },
    "TOAST.PAUSE": {
      actions: ["pauseToasts"],
    },
    "TOAST.SWIPE_END": {
      actions: ["resumeToasts"],
    },
  },

  states: {
    stack: {
      on: {
        "REGION.POINTER_LEAVE": [
          {
            // Toasts moving out from under the pointer: decide once they settle
            guard: "isLayoutSettling",
            actions: ["setPointerPosition"],
          },
          {
            guard: "isOverlapping",
            target: "overlap",
            actions: ["clearPointerWithin", "resumeToasts"],
          },
          {
            actions: ["clearPointerWithin", "resumeToasts"],
          },
        ],
        "REGION.OVERLAP": {
          target: "overlap",
        },
        "REGION.FOCUS": {
          actions: ["setLastFocusedEl", "pauseToasts"],
        },
        "REGION.POINTER_ENTER": {
          actions: ["setPointerWithin", "setPointerPosition", "pauseToasts"],
        },
      },
    },

    overlap: {
      on: {
        "REGION.STACK": {
          target: "stack",
        },
        "REGION.POINTER_ENTER": {
          target: "stack",
          actions: ["setPointerWithin", "setPointerPosition", "pauseToasts"],
        },
        "REGION.POINTER_LEAVE": [
          {
            guard: "isLayoutSettling",
            actions: ["setPointerPosition"],
          },
          {
            actions: ["clearPointerWithin", "resumeToasts"],
          },
        ],
        "REGION.FOCUS": {
          target: "stack",
          actions: ["setLastFocusedEl", "pauseToasts"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isOverlapping: ({ computed }) => computed("overlap"),
      isPointerOut: ({ refs }) => !refs.get("isPointerWithin"),
      isLayoutSettling: ({ refs }) => refs.get("layoutSettleCleanup") != null,
    },

    effects: {
      announceToasts({ prop, scope }) {
        const doc = scope.getDoc()
        const regions = {
          polite: createLiveRegion({ level: "polite", document: doc }),
          assertive: createLiveRegion({ level: "assertive", document: doc }),
        }
        const pending = { polite: new Map<string, ToastProps>(), assertive: new Map<string, ToastProps>() }
        const announced = new Map<string, string>()
        const batch = Timeout.create()

        // Text is read at flush, after the batch delay, so rendered (non-string) content is in the DOM
        const flush = () => {
          for (const level of ["assertive", "polite"] as const) {
            const texts: string[] = []
            pending[level].forEach((toast, id) => {
              const text = getAnnouncement(toast, scope.getById(id))
              if (!text || announced.get(id) === text) return
              announced.set(id, text)
              texts.push(text)
            })
            if (texts.length) regions[level].announce(texts.join(". "))
            pending[level].clear()
          }
        }

        const unsubscribe = prop("store").subscribe((toast) => {
          if (toast.dismiss) {
            announced.delete(toast.id)
            pending.polite.delete(toast.id)
            pending.assertive.delete(toast.id)
            return
          }

          const level: "polite" | "assertive" = toast.announce ?? (toast.type === "error" ? "assertive" : "polite")
          const other = level === "assertive" ? "polite" : "assertive"
          pending[other].delete(toast.id)
          pending[level].set(toast.id, toast)
          if (!batch.isActive()) batch.start(ANNOUNCE_BATCH_MS, flush)
        })

        return () => {
          unsubscribe()
          batch.cancel()
          regions.polite.destroy()
          regions.assertive.destroy()
        }
      },

      subscribeToStore({ context, prop }) {
        const store = prop("store")
        context.set("toasts", store.getVisibleToasts() as any)
        return store.subscribe((toast) => {
          if (toast.dismiss) {
            context.set("toasts", (prev) => prev.filter((t) => t.id !== toast.id))
            return
          }

          context.set("toasts", (prev) => {
            const index = prev.findIndex((t) => t.id === toast.id)
            if (index !== -1) {
              return [...prev.slice(0, index), { ...prev[index], ...toast }, ...prev.slice(index + 1)]
            }
            return [toast as any, ...prev]
          })
        })
      },
      subscribeToLayout({ prop, send }) {
        return prop("store").subscribeLayout((stacked) => {
          send({ type: stacked ? "REGION.STACK" : "REGION.OVERLAP" })
        })
      },
      trackHotKeyPress({ prop, send, scope }) {
        const handleKeyDown = (event: KeyboardEvent) => {
          const { hotkey } = prop("store").attrs
          const isHotkeyPressed = hotkey.every((key) => (event as any)[key] || event.code === key)
          if (!isHotkeyPressed) return
          send({ type: "DOC.HOTKEY" })
        }
        return addGlobalEvent(scope.getDoc(), "keydown", handleKeyDown, { capture: true })
      },
      trackPageIdle({ prop, send, scope, refs }) {
        const { pauseOnPageIdle } = prop("store").attrs
        if (!pauseOnPageIdle) return

        const doc = scope.getDoc()
        const win = scope.getWin()
        if (doc.visibilityState === "hidden") send({ type: "PAUSE_ALL" })

        const onVisibilityChange = () => {
          send({ type: doc.visibilityState === "hidden" ? "PAUSE_ALL" : "RESUME_ALL" })
        }

        // Flagged by events, not `hasFocus()`, so a page that loads unfocused still closes its toasts
        const onWindowBlur = () => {
          refs.set("isWindowBlurred", true)
          send({ type: "PAUSE_ALL" })
        }

        const onWindowFocus = () => {
          refs.set("isWindowBlurred", false)
          send({ type: "RESUME_ALL" })
        }

        return callAll(
          addGlobalEvent(doc, "visibilitychange", onVisibilityChange),
          addGlobalEvent(win, "blur", onWindowBlur),
          addGlobalEvent(win, "focus", onWindowFocus),
          () => refs.set("isWindowBlurred", false),
        )
      },
    },

    actions: {
      trackPersistentLayer({ refs, context, computed, scope }) {
        const toasts = context.get("toasts")
        const placement = computed("placement")
        const hasToasts = toasts.length > 0

        if (!hasToasts) {
          refs.get("dismissableCleanup")?.()
          refs.set("dismissableCleanup", undefined)
          return
        }

        if (hasToasts && refs.get("dismissableCleanup")) {
          return
        }

        // usable over every popup, even a modal one
        const groupEl = () => dom.getRegionEl(scope, placement)
        const cleanup = trackPersistentLayer(groupEl, { defer: true, getRootNode: scope.getRootNode })
        refs.set("dismissableCleanup", cleanup)
      },
      clearPersistentLayer({ refs }) {
        refs.get("dismissableCleanup")?.()
        refs.set("dismissableCleanup", undefined)
      },
      focusRegionEl({ scope, computed }) {
        // Leave the hotkey to a group that has toasts
        if (computed("count") === 0) return
        queueMicrotask(() => {
          dom.getRegionEl(scope, computed("placement"))?.focus()
        })
      },
      pauseToasts({ prop }) {
        prop("store").pause()
      },
      resumeToasts({ prop, refs, scope, event }) {
        if (event.type === "REGION.BLUR") refs.set("isFocusWithin", false)

        const hidden = scope.getDoc().visibilityState === "hidden"
        const idle = prop("store").attrs.pauseOnPageIdle && (hidden || refs.get("isWindowBlurred"))
        if (idle || refs.get("isPointerWithin") || refs.get("isFocusWithin")) return

        prop("store").resume()
      },
      removeToast({ prop, event }) {
        prop("store").remove(event.id)
      },
      // Toasts can leave without dismissing (e.g. `store.remove`), so prune by the current list
      removeStaleHeights({ context }) {
        const ids = new Set(context.get("toasts").map((toast) => toast.id))
        context.set("heights", (heights) => {
          const next = heights.filter((height) => ids.has(height.id))
          return next.length === heights.length ? heights : next
        })
      },
      setPointerPosition({ refs, event }) {
        if (event.position) refs.set("pointerPosition", event.position)
      },

      collapsedIfEmpty({ send, computed }) {
        if (!computed("overlap") || computed("count") > 1) return
        send({ type: "REGION.OVERLAP" })
      },
      setLastFocusedEl({ refs, event }) {
        if (refs.get("isFocusWithin")) return

        refs.set("isFocusWithin", true)
        refs.set("lastFocusedEl", event.target ?? null)
      },
      moveFocusOnDismiss({ refs, scope, computed, event }) {
        if (event.focusVisible) {
          const toastEls = dom.getToastEls(scope, computed("placement"))
          const index = toastEls.findIndex((el) => contains(el, scope.getActiveElement()))
          const nextEl = findOpenToast(toastEls, index + 1, 1) ?? findOpenToast(toastEls, index - 1, -1)
          if (nextEl) {
            nextEl.focus({ preventScroll: true })
            return
          }
        }

        const lastFocusedEl = refs.get("lastFocusedEl")
        if (event.focusVisible && lastFocusedEl) {
          lastFocusedEl.focus({ preventScroll: true })
        } else {
          scope.getActiveElement()?.blur()
        }
      },
      resetInteractionIfEmpty({ refs, prop, scope, computed }) {
        if (computed("count") > 0) return
        refs.set("isFocusWithin", false)
        refs.set("isPointerWithin", false)
        refs.set("pointerPosition", null)
        refs.set("lastFocusedEl", null)
        const hidden = scope.getDoc().visibilityState === "hidden"
        const idle = prop("store").attrs.pauseOnPageIdle && (hidden || refs.get("isWindowBlurred"))
        if (!idle) prop("store").resume()
      },
      restoreFocusIfPointerOut({ refs }) {
        if (!refs.get("lastFocusedEl") || refs.get("isPointerWithin")) return
        refs.get("lastFocusedEl")?.focus({ preventScroll: true })
        refs.set("lastFocusedEl", null)
        refs.set("isFocusWithin", false)
      },
      setPointerWithin({ refs }) {
        refs.set("isPointerWithin", true)
      },
      clearPointerWithin({ refs }) {
        refs.set("isPointerWithin", false)
        if (refs.get("lastFocusedEl") && !refs.get("isFocusWithin")) {
          refs.get("lastFocusedEl")?.focus({ preventScroll: true })
          refs.set("lastFocusedEl", null)
        }
      },
      clearFocusWithin({ refs }) {
        refs.set("isFocusWithin", false)
      },
      clearLastFocusedEl({ refs }) {
        if (!refs.get("lastFocusedEl")) return
        refs.get("lastFocusedEl")?.focus({ preventScroll: true })
        refs.set("lastFocusedEl", null)
        refs.set("isFocusWithin", false)
      },
      waitForLayoutSettle({ refs, scope, computed, send }) {
        refs.get("layoutSettleCleanup")?.()

        const doc = scope.getDoc()
        const placement = computed("placement")

        const isPointerOverRegion = () => {
          const position = refs.get("pointerPosition")
          if (!position) return false
          return contains(dom.getRegionEl(scope, placement), doc.elementFromPoint(position.x, position.y))
        }

        const stop = callAll(
          addGlobalEvent<PointerEvent>(doc, "pointermove", (event) => {
            refs.set("pointerPosition", { x: event.clientX, y: event.clientY })
          }),
          addGlobalEvent<PointerEvent>(doc, "pointerout", (event) => {
            // Left the window
            if (!event.relatedTarget) refs.set("pointerPosition", null)
          }),
          dom.waitForAnimations(
            () => dom.getToastEls(scope, placement),
            () => {
              stop()
              refs.set("layoutSettleCleanup", null)
              if (!refs.get("isPointerWithin") || isPointerOverRegion()) return
              send({ type: "REGION.POINTER_LEAVE", placement })
            },
          ),
        )

        refs.set("layoutSettleCleanup", stop)
      },
      clearLayoutSettle({ refs }) {
        refs.get("layoutSettleCleanup")?.()
        refs.set("layoutSettleCleanup", null)
      },
    },
  },
})

function findOpenToast(toastEls: HTMLElement[], from: number, step: number) {
  for (let i = from; i >= 0 && i < toastEls.length; i += step) {
    if (toastEls[i].dataset.state === "open") return toastEls[i]
  }
  return null
}
