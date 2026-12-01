import { setup, type Params, type Scope } from "@zag-js/core"
import { getDismissReason, trackDismissableElement, type LayerSnapshot } from "@zag-js/dom-query/dismissable"
import { addDomEvent, AnimationFrame, contains, navigate } from "@zag-js/dom-query"
import type { ActivationDirection, Point, Rect, Size } from "@zag-js/types"
import { callAll } from "@zag-js/utils/functions"
import { ensureProps } from "@zag-js/utils/guard"
import * as dom from "./navigation-menu.dom"
import type { NavigationMenuSchema, ValueChangeReason } from "./navigation-menu.types"
import {
  clearAllOpenTimeouts,
  clearCloseTimeout,
  clearOpenTimeout,
  setCloseTimeout,
  setOpenTimeout,
} from "./navigation-menu.utils"

const { createMachine } = setup<NavigationMenuSchema>()

export const machine = createMachine({
  props({ props }) {
    ensureProps(props, ["id"])
    return {
      dir: "ltr",
      openDelay: 200,
      closeDelay: 300,
      orientation: "horizontal",
      defaultValue: "",
      ...props,
    }
  },

  context({ prop, bindable, getRefs }) {
    return {
      layer: bindable<LayerSnapshot | null>(() => ({
        defaultValue: null,
      })),
      // value tracking
      value: bindable<string>(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        sync: true,
        onChange(value) {
          // Timers change the value outside an event, so the reason is kept in a ref
          prop("onValueChange")?.({ value, reason: getRefs().get("valueChangeReason") })
        },
      })),
      previousValue: bindable<string>(() => ({
        defaultValue: "",
        sync: true,
      })),
      activationDirection: bindable<ActivationDirection>(() => ({
        defaultValue: "none",
        sync: true,
      })),

      // viewport
      viewportSize: bindable<Size | null>(() => ({
        defaultValue: null,
        sync: true,
      })),
      isViewportRendered: bindable<boolean>(() => ({
        defaultValue: false,
      })),
      viewportPosition: bindable<Point | null>(() => ({
        defaultValue: null,
      })),

      // nodes
      contentNode: bindable<HTMLElement | null>(() => ({
        defaultValue: null,
      })),
      triggerRect: bindable<Rect | null>(() => ({
        defaultValue: null,
        sync: true,
      })),
      triggerNode: bindable<HTMLElement | null>(() => ({
        defaultValue: null,
      })),
    }
  },

  computed: {
    open: ({ context }) => context.get("value") != null,
  },

  watch({ track, action, context }) {
    track([() => context.get("value")], () => {
      action(["restoreTabOrder", "setTriggerNode", "syncContentNode"])
    })
  },

  refs() {
    return {
      restoreContentTabOrder: undefined,
      contentResizeObserverCleanup: undefined,
      contentDismissableCleanup: undefined,
      contentExitCompleteCleanup: undefined,
      triggerResizeObserverCleanup: undefined,
      closeTimeoutId: null,
      openTimeoutIds: {},
      valueChangeReason: undefined,
      focusFrame: AnimationFrame.create(),
    }
  },

  entry: ["checkViewportNode", "setTriggerNode", "syncContentNode"],

  exit: ["cleanupObservers", "clearAllTimeouts", "cancelFocusFrame"],

  effects: ["trackDocumentResize"],

  initialState() {
    return "idle"
  },

  on: {
    "VALUE.SET": {
      actions: ["setValue"],
    },
    "VIEWPORT.POSITION": {
      actions: ["setViewportPosition"],
    },
    "TRIGGER.POINTERENTER": {
      actions: ["clearCloseTimeout", "setValueWithDelay"],
    },
    "TRIGGER.POINTERLEAVE": [
      {
        actions: ["setCloseTimeout", "resetValueWithDelay"],
      },
    ],
    "TRIGGER.CLICK": [
      {
        guard: "isItemOpen",
        actions: ["deselectValue"],
      },
      {
        actions: ["selectValue"],
      },
    ],
    "CONTENT.FOCUS": {
      actions: ["restoreTabOrder", "focusFirstTabbableEl"],
    },
    "CONTENT.BLUR": {
      actions: ["removeFromTabOrder"],
    },
    "CONTENT.POINTERENTER": {
      actions: ["clearCloseTimeout"],
    },
    "CONTENT.POINTERLEAVE": {
      actions: ["setCloseTimeout"],
    },
    "ITEM.NAVIGATE": {
      actions: ["focusNextLink"],
    },
    "ITEM.CLOSE": {
      actions: ["focusTrigger", "deselectValue"],
    },
    CLOSE: {
      // restore focus before deselecting, since deselecting can unmount the content synchronously
      actions: ["clearAllOpenTimeouts", "focusTriggerIfNeeded", "deselectValue", "removeFromTabOrder"],
    },
  },

  states: {
    idle: {},
  },

  implementations: {
    guards: {
      isItemOpen: ({ context, event }) => context.get("value") === event.value,
    },

    effects: {
      trackDocumentResize({ scope, send }) {
        const doc = scope.getDoc()
        return dom.trackResizeObserver([doc.body, dom.getRootEl(scope)], () => {
          send({ type: "VIEWPORT.POSITION" })
        })
      },
    },

    actions: {
      setValue({ context, event, scope, prop, refs }) {
        refs.set("valueChangeReason", (event.src as ValueChangeReason | undefined) ?? "script")
        const direction = dom.getActivationDirection(scope, context.get("value"), event.value, prop("orientation"))
        context.set("activationDirection", direction)
        context.set("value", event.value)
      },
      clearCloseTimeout({ refs }) {
        clearCloseTimeout(refs)
      },
      clearAllOpenTimeouts({ refs }) {
        clearAllOpenTimeouts(refs)
      },
      setCloseTimeout({ refs, context, prop }) {
        setCloseTimeout(refs, context, prop)
      },
      resetValueWithDelay({ event, refs }) {
        clearOpenTimeout(refs, event.value)
      },
      setValueWithDelay({ event, prop, context, refs, scope }) {
        // Skip delay if the menu is already open (within grace period)
        const shouldSkipDelay = context.get("value") !== ""

        clearOpenTimeout(refs, event.value)

        const openTimeoutId = window.setTimeout(
          () => {
            const innerTimeoutId = window.setTimeout(() => {
              clearOpenTimeout(refs, event.value)
              refs.set("valueChangeReason", "trigger-hover")
              changeValue(context, scope, prop, event.value)
            })
            setOpenTimeout(refs, event.value, innerTimeoutId)
          },
          shouldSkipDelay ? 0 : prop("openDelay"),
        )

        setOpenTimeout(refs, event.value, openTimeoutId)
      },
      selectValue: ({ context, event, scope, prop, refs }) => {
        // When selecting item we trigger update immediately
        refs.set("valueChangeReason", event.src as ValueChangeReason | undefined)
        changeValue(context, scope, prop, event.value)
      },
      deselectValue: ({ context, event, refs }) => {
        // When deselecting, clear immediately to prevent overlap
        refs.set("valueChangeReason", event.src as ValueChangeReason | undefined)
        context.set("value", "")
        context.set("previousValue", "")
        context.set("activationDirection", "none")
      },

      syncContentNode({ context, scope, refs, send }) {
        refs.get("contentResizeObserverCleanup")?.()
        refs.get("contentDismissableCleanup")?.()
        refs.get("contentExitCompleteCleanup")?.()

        // If there's a previous value, listen for exitcomplete on its content
        const previousValue = context.get("previousValue")
        if (previousValue) {
          const previousContentEl = dom.getContentEl(scope, previousValue)
          const viewportEl = dom.getViewportEl(scope)
          if (previousContentEl) {
            const onExitComplete = () => context.set("previousValue", "")
            refs.set(
              "contentExitCompleteCleanup",
              callAll(
                addDomEvent(previousContentEl, "exitcomplete", onExitComplete),
                addDomEvent(viewportEl, "exitcomplete", onExitComplete),
              ),
            )
          }
        }

        const contentEl = dom.getContentEl(scope, context.get("value"))

        if (!contentEl) return
        context.set("contentNode", contentEl)

        /////////////////////////////////////////////////////////////////////////////////////////

        if (context.get("isViewportRendered")) {
          const contentResizeObserver = dom.trackResizeObserver([contentEl], () => {
            const contentEl = dom.getContentEl(scope, context.get("value"))
            if (!contentEl) return
            context.set("viewportSize", { width: contentEl.offsetWidth, height: contentEl.offsetHeight })
            send({ type: "VIEWPORT.POSITION" })
          })
          refs.set("contentResizeObserverCleanup", contentResizeObserver)
        }

        /////////////////////////////////////////////////////////////////////////////////////////

        const getContentEl = () => {
          return dom.getViewportEl(scope) || dom.getContentEl(scope, context.get("value"))
        }

        const contentDismissable = trackDismissableElement(getContentEl, {
          defer: true,
          onLayerChange(layer) {
            context.set("layer", layer)
          },
          getRootNode: scope.getRootNode,
          onFocusOutside(event) {
            const target = event.detail.target as HTMLElement

            if (target.matches("[data-navigation-menu-trigger]") || target.matches("[data-trigger-proxy]")) {
              event.preventDefault()
            }

            if (!event.defaultPrevented) {
              send({ type: "CONTENT.BLUR" })
              // Only dismiss content when focus moves outside of the menu
              if (contains(dom.getRootEl(scope), target)) {
                event.preventDefault()
              }
            }
          },

          onPointerDownOutside(event) {
            const target = event.detail.target as HTMLElement
            if (!event.defaultPrevented) {
              const isTrigger = dom.getTriggerEls(scope).some((node) => node.contains(target))
              const isRootViewport = contains(dom.getViewportEl(scope), target)
              if (isTrigger || isRootViewport) {
                event.preventDefault()
              }
            }
          },
          onDismiss(event) {
            send({ type: "CLOSE", value: context.get("value"), src: getDismissReason(event) })
          },
        })

        refs.set("contentDismissableCleanup", contentDismissable)
      },

      setTriggerNode({ context, scope, refs }) {
        refs.get("triggerResizeObserverCleanup")?.()

        const node = dom.getTriggerEl(scope, context.get("value"))
        if (!node) return

        context.set("triggerNode", node)

        const exec = () => {
          const rect = { x: node.offsetLeft, y: node.offsetTop, width: node.offsetWidth, height: node.offsetHeight }
          context.set("triggerRect", rect)
        }

        const listEl = dom.getListEl(scope)
        const triggerResizeObserver = dom.trackResizeObserver([node, listEl], exec)
        refs.set("triggerResizeObserverCleanup", triggerResizeObserver)
      },

      focusFirstTabbableEl({ event, scope, context, refs }) {
        refs.get("focusFrame").request(() => {
          const value = event.value || context.get("value")
          const candidates = dom.getTabbableEls(scope, value)
          const elements = event.side === "start" ? candidates : candidates.reverse()
          if (elements.length) dom.focusFirst(scope, elements)
        })
      },

      focusNextLink({ event, scope }) {
        const activeEl = scope.getActiveElement()
        const linkEls = dom.getLinkEls(scope, event.value)
        if (activeEl == null || !linkEls.includes(activeEl)) return
        const el = navigate(linkEls, activeEl, { key: event.key, loop: false })
        el?.focus()
      },

      focusTrigger({ scope, event, context }) {
        const value = event.value ?? context.get("value")
        dom.getTriggerEl(scope, value)?.focus()
      },

      focusTriggerIfNeeded({ event, scope }) {
        const value = event.value
        const contentEl = dom.getContentEl(scope, value)
        if (!contains(contentEl, scope.getActiveElement())) return
        dom.getTriggerEl(scope, value)?.focus()
      },

      removeFromTabOrder({ event, scope, refs, context }) {
        const value = event.value ?? context.get("value")
        const candidates = dom.getTabbableEls(scope, value)
        if (candidates.length) refs.set("restoreContentTabOrder", dom.removeFromTabOrder(candidates))
      },
      restoreTabOrder({ refs }) {
        refs.get("restoreContentTabOrder")?.()
      },
      cancelFocusFrame({ refs }) {
        refs.get("focusFrame").cancel()
      },
      clearAllTimeouts({ refs }) {
        clearCloseTimeout(refs)
        clearAllOpenTimeouts(refs)
      },
      cleanupObservers({ refs }) {
        refs.get("contentResizeObserverCleanup")?.()
        refs.get("contentDismissableCleanup")?.()
        refs.get("triggerResizeObserverCleanup")?.()
        refs.get("restoreContentTabOrder")?.()
        refs.get("contentExitCompleteCleanup")?.()
      },

      checkViewportNode({ context, scope }) {
        context.set("isViewportRendered", !!dom.getViewportEl(scope))
      },

      setViewportPosition({ context, scope }) {
        const triggerNode = context.get("triggerNode")
        const contentNode = context.get("contentNode")

        const rootEl = dom.getRootEl(scope)
        const doc = scope.getDoc()

        const viewportEl = dom.getViewportEl(scope)
        const align = viewportEl?.dataset.align || "center"

        if (contentNode && triggerNode && rootEl) {
          const bodyWidth = doc.documentElement.offsetWidth
          const bodyHeight = doc.documentElement.offsetHeight

          const rootRect = rootEl.getBoundingClientRect()
          const triggerRect = triggerNode.getBoundingClientRect()

          const { offsetWidth, offsetHeight } = contentNode

          // Find the beginning of the position of the menu item
          const startPositionLeft = triggerRect.left - rootRect.left
          const startPositionTop = triggerRect.top - rootRect.top

          // Aligning to specified alignment
          let x = null
          let y = null
          switch (align) {
            case "start":
              x = startPositionLeft
              y = startPositionTop
              break
            case "end":
              x = startPositionLeft - offsetWidth + triggerRect.width
              y = startPositionTop - offsetHeight + triggerRect.height
              break
            default:
              // center
              x = startPositionLeft - offsetWidth / 2 + triggerRect.width / 2
              y = startPositionTop - offsetHeight / 2 + triggerRect.height / 2
          }

          const screenOffset = 10

          // Do not let go of the left side of the screen
          if (x + rootRect.left < screenOffset) {
            x = screenOffset - rootRect.left
          }

          // Now also check the right side of the screen
          const rightOffset = x + rootRect.left + offsetWidth
          if (rightOffset > bodyWidth - screenOffset) {
            x -= rightOffset - bodyWidth + screenOffset

            // Recheck the left side of the screen
            if (x < screenOffset - rootRect.left) {
              // Just set the menu to the full width of the screen
              x = screenOffset - rootRect.left
            }
          }

          // Do not let go of the top side of the screen
          if (y + rootRect.top < screenOffset) {
            y = screenOffset - rootRect.top
          }

          // Now also check the bottom side of the screen
          const bottomOffset = y + rootRect.top + offsetHeight
          if (bottomOffset > bodyHeight - screenOffset) {
            y -= bottomOffset - bodyHeight + screenOffset

            // Recheck the top side of the screen
            if (y < screenOffset - rootRect.top) {
              // Just set the menu to the full height of the screen
              y = screenOffset - rootRect.top
            }
          }

          // Possible blurring font with decimal values
          x = Math.round(x)
          y = Math.round(y)

          context.set("viewportPosition", { x, y })
        }
      },
    },
  },
})

function changeValue(
  context: Params<NavigationMenuSchema>["context"],
  scope: Scope,
  prop: Params<NavigationMenuSchema>["prop"],
  value: string,
) {
  const previousValue = context.get("value")
  context.set("activationDirection", dom.getActivationDirection(scope, previousValue, value, prop("orientation")))
  context.set("previousValue", previousValue)
  context.set("value", value)
}
