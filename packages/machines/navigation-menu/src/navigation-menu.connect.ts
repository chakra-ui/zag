import { getDismissableLayerAttrs, getDismissableLayerStyle } from "@zag-js/dom-query/dismissable"
import {
  contains,
  dataAttr,
  getWindow,
  getEventTarget,
  getNativeEvent,
  isCtrlOrMetaKey,
  isSelfTarget,
  isVirtualClick,
  visuallyHiddenStyle,
} from "@zag-js/dom-query"
import { getTabbables } from "@zag-js/dom-query/tabbable"
import { getPlacementSide, getPlacementStyles, type PlacementSide } from "@zag-js/popper"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { toPx } from "@zag-js/utils/number"
import { parts } from "./navigation-menu.anatomy"
import * as dom from "./navigation-menu.dom"
import { navigate } from "./navigation-menu.utils"
import type {
  ContentProps,
  ContentState,
  ItemProps,
  ItemState,
  NavigationMenuApi,
  NavigationMenuService,
  RootState,
  TriggerState,
  ViewportState,
} from "./navigation-menu.types"

export function connect<T extends PropTypes>(
  service: NavigationMenuService,
  normalize: NormalizeProps<T>,
): NavigationMenuApi<T> {
  const { context, send, prop, scope } = service
  const layer = context.get("layer")
  const translations = prop("translations")

  const triggerRect = context.get("triggerRect")

  const viewportSize = context.get("viewportSize")
  const currentPlacement = context.get("currentPlacement")

  const value = context.get("value")
  const previousValue = context.get("previousValue")
  const open = Boolean(value)

  const hasViewport = context.get("hasViewport")
  const viewportLayer = hasViewport ? layer : null
  const direction = context.get("activationDirection")
  const activationDirection = direction === "none" ? null : direction
  const isFreshOpen = value && !previousValue
  // transitions wait for the first placement, so a fresh open appears in place and only switches glide
  const isViewportPlaced = context.get("isViewportPlaced")

  // -----------------------------------------------------------------------------
  // State getters: pure, serializable per-part state, independent of `normalize`
  // -----------------------------------------------------------------------------

  function getRootState(): RootState {
    return { open, orientation: prop("orientation") }
  }

  function getViewportState(): ViewportState {
    return { ...getRootState(), activationDirection }
  }

  function getItemState(props: ItemProps): ItemState {
    const selected = value === props.value
    const wasSelected = !value && previousValue === props.value
    return { selected, wasSelected, open: selected || wasSelected, disabled: !!props.disabled }
  }

  function getTriggerState(props: ItemProps): TriggerState {
    const itemState = getItemState(props)
    return { disabled: itemState.disabled, open: itemState.selected }
  }

  function getContentState(props: ContentProps): ContentState {
    const itemState = getItemState(props)
    const currentValue = context.get("value") || context.get("previousValue")
    const selected = hasViewport ? currentValue === props.value : itemState.selected
    const contentLayer = !hasViewport && selected ? layer : null
    return {
      open: selected,
      nested: !!contentLayer?.nested,
      hasNested: !!contentLayer?.hasNested,
      activationDirection,
    }
  }

  // -----------------------------------------------------------------------------
  // Prop getters
  // -----------------------------------------------------------------------------

  return {
    open,
    value,
    orientation: prop("orientation"),
    hasViewport,
    activationDirection,
    getViewportNode() {
      return dom.getViewportEl(scope)
    },
    setValue(value, reason = "script") {
      if (!value) {
        send({ type: "CLOSE", value: context.get("value"), src: reason })
        return
      }
      send({ type: "VALUE.SET", value, src: reason })
    },
    clearValue(reason = "script") {
      send({ type: "CLOSE", value: context.get("value"), src: reason })
    },
    focus(value) {
      const triggerValue = value ?? context.get("value")
      const triggerEl = triggerValue
        ? dom.getTriggerEl(scope, triggerValue)
        : dom.getTriggerEls(scope).find((el) => !el.hasAttribute("data-disabled"))
      triggerEl?.focus()
    },
    reposition() {
      send({ type: "VIEWPORT.POSITION" })
    },

    getRootState,
    getRootProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.root.attrs(scope.id),
        id: dom.getRootId(scope),
        "aria-label": translations?.rootLabel,
        "data-orientation": rootState.orientation,
        dir: prop("dir"),
        style: {
          "--viewport-width": toPx(viewportSize?.width),
          "--viewport-height": toPx(viewportSize?.height),
        },
      })
    },

    getListProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.list.attrs(scope.id),
        id: dom.getListId(scope),
        dir: prop("dir"),
        "data-orientation": rootState.orientation,
        style: { position: "relative" },
      })
    },

    getItemProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.item.attrs(scope.id),
        id: dom.getItemId(scope, props.value),
        dir: prop("dir"),
        "data-value": props.value,
        "data-state": itemState.open ? "open" : "closed",
        "data-orientation": prop("orientation"),
        "data-disabled": dataAttr(itemState.disabled),
        onKeyDown(event) {
          // Other controls in the panel, like a search field, keep their own keys
          if (!dom.isTriggerOrLink(getEventTarget(event))) return
          switch (event.key) {
            case "ArrowDown":
            case "ArrowUp":
            case "ArrowLeft":
            case "ArrowRight":
            case "Home":
            case "End": {
              send({ type: "ITEM.NAVIGATE", value: props.value, key: event.key })
              event.preventDefault()
              event.stopPropagation()
              break
            }
            default:
              break
          }
        },
      })
    },

    getIndicatorProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.indicator.attrs(scope.id),
        "aria-hidden": true,
        dir: prop("dir"),
        hidden: !rootState.open,
        "data-state": rootState.open ? "open" : "closed",
        "data-orientation": rootState.orientation,
        "data-instant": dataAttr(!!isFreshOpen),
        style: {
          position: "absolute",
          "--trigger-width": toPx(triggerRect?.width),
          "--trigger-height": toPx(triggerRect?.height),
          "--trigger-x": toPx(triggerRect?.x),
          "--trigger-y": toPx(triggerRect?.y),
        },
      })
    },

    getArrowProps() {
      const rootState = getRootState()
      return normalize.element({
        ...parts.arrow.attrs(scope.id),
        "aria-hidden": true,
        dir: prop("dir"),
        "data-orientation": rootState.orientation,
      })
    },

    getTriggerState,
    getTriggerProps(props) {
      const itemState = getItemState(props)
      const triggerState = getTriggerState(props)
      return normalize.button({
        ...parts.trigger.attrs(scope.id),
        id: dom.getTriggerId(scope, props.value),
        type: "button",
        dir: prop("dir"),
        disabled: triggerState.disabled,
        "data-orientation": prop("orientation"),
        "data-value": props.value,
        "data-state": triggerState.open ? "open" : "closed",
        "data-disabled": dataAttr(triggerState.disabled),
        "aria-controls": dom.getContentId(scope, props.value),
        "aria-expanded": triggerState.open,
        onPointerEnter(event) {
          if (prop("disableHoverTrigger")) return
          if (event.pointerType === "touch") return
          if (itemState.disabled) return
          send({ type: "TRIGGER.POINTERENTER", value: props.value, point: { x: event.clientX, y: event.clientY } })
        },
        onPointerMove(event) {
          if (prop("disableHoverTrigger")) return
          if (event.pointerType === "touch") return
          if (itemState.disabled) return
          send({ type: "TRIGGER.POINTERMOVE", value: props.value, point: { x: event.clientX, y: event.clientY } })
        },
        onPointerLeave(event) {
          if (prop("disableHoverTrigger")) return
          if (event.pointerType === "touch") return
          if (itemState.disabled) return
          send({ type: "TRIGGER.POINTERLEAVE", value: props.value, point: { x: event.clientX, y: event.clientY } })
        },
        onClick(event) {
          if (prop("disableClickTrigger")) return
          send({
            type: "TRIGGER.CLICK",
            value: props.value,
            src: "trigger-click",
            pointer: !isVirtualClick(getNativeEvent(event)),
          })
        },
        onKeyDown(event) {
          const verticalEntryKey = prop("dir") === "rtl" ? "ArrowLeft" : "ArrowRight"
          const entryKey = {
            horizontal: "ArrowDown",
            vertical: verticalEntryKey,
          }[prop("orientation")]

          // Handle entry key (open menu and focus first link)
          if (event.key === entryKey && (open || !prop("disableClickTrigger"))) {
            send({ type: "CONTENT.FOCUS", side: "start", value: props.value, src: "arrow-key" })
            event.preventDefault()
            event.stopPropagation()
            return
          }

          // Handle arrow key navigation between triggers
          const elements = dom.getNavigableEls(scope)
          const currentElement = event.currentTarget as HTMLElement

          const nextElement = navigate(elements, currentElement, {
            key: event.key,
            orientation: prop("orientation"),
            dir: prop("dir"),
            loop: false,
          })

          if (nextElement) {
            nextElement.focus()
            event.preventDefault()
            event.stopPropagation()
          }
        },
      })
    },

    getTriggerIndicatorProps(props) {
      const triggerState = getTriggerState(props)
      return normalize.element({
        ...parts.triggerIndicator.attrs(scope.id),
        "aria-hidden": true,
        dir: prop("dir"),
        "data-orientation": prop("orientation"),
        "data-value": props.value,
        "data-state": triggerState.open ? "open" : "closed",
        "data-disabled": dataAttr(triggerState.disabled),
      })
    },

    getTriggerProxyProps(props) {
      const itemState = getItemState(props)

      return normalize.element({
        "aria-hidden": true,
        tabIndex: 0,
        "data-trigger-proxy": "",
        id: dom.getTriggerProxyId(scope, props.value),
        hidden: !itemState.selected,
        style: visuallyHiddenStyle,
        onFocus(event) {
          const contentEl = dom.getContentEl(scope, props.value)
          if (!contentEl) return
          const prevFocusedEl = event.relatedTarget as HTMLElement | null

          const wasTriggerFocused = prevFocusedEl === dom.getTriggerEl(scope, props.value)
          const wasFocusFromContent = contains(contentEl, prevFocusedEl)

          if (wasTriggerFocused || !wasFocusFromContent) {
            send({ type: "CONTENT.FOCUS", side: wasTriggerFocused ? "start" : "end" })
          }
        },
      })
    },

    getViewportProxyProps(props) {
      const itemState = getItemState(props)

      // Only render when item is open and viewport is used
      if (!itemState.selected || !hasViewport) {
        return { hidden: true }
      }

      return normalize.element({
        "aria-owns": dom.getContentId(scope, props.value),
      })
    },

    getLinkProps(props) {
      const { closeOnClick = true } = props
      return normalize.element({
        ...parts.link.attrs(scope.id),
        dir: prop("dir"),
        "data-orientation": prop("orientation"),
        "data-value": props.value,
        "data-current": dataAttr(props.current),
        "aria-current": props.current ? "page" : undefined,
        onClick(event) {
          const target = event.currentTarget

          const win = getWindow(target)
          const onSelect = props.onSelect as EventListener
          target.addEventListener("link.select", onSelect, { once: true })

          const linkSelectEvent = new win.CustomEvent("link.select", {
            bubbles: true,
            cancelable: true,
            detail: { originalEvent: event },
          })

          target.dispatchEvent(linkSelectEvent)

          if (closeOnClick && !linkSelectEvent.defaultPrevented && !isCtrlOrMetaKey(event)) {
            send({ type: "CLOSE", src: "item-select" })
          }
        },
        onKeyDown(event) {
          // Handle arrow key navigation between triggers and links
          const currentElement = event.currentTarget as HTMLElement

          // Check if this link is inside a content element (vs. direct child of item)
          const contentEl = currentElement.closest("[data-navigation-menu-content]")

          // If link is inside content, navigate among content links
          // Otherwise, navigate among top-level elements (triggers and direct child links)
          const elements = contentEl ? dom.getLinkEls(scope, props.value) : dom.getNavigableEls(scope)

          const nextElement = navigate(elements, currentElement, {
            key: event.key,
            // a panel can lay its links out either way, so every arrow moves between them
            orientation: contentEl ? "both" : prop("orientation"),
            dir: prop("dir"),
            loop: false,
          })

          if (nextElement) {
            nextElement.focus()
            event.preventDefault()
            event.stopPropagation()
          }
        },
      })
    },

    getContentState,
    getContentProps(props) {
      const contentState = getContentState(props)

      const contentLayer = !hasViewport && contentState.open ? layer : null

      return normalize.element({
        ...parts.content.attrs(scope.id),
        id: dom.getContentId(scope, props.value),
        dir: prop("dir"),
        hidden: !contentState.open,
        "aria-labelledby": dom.getTriggerId(scope, props.value),
        "data-state": contentState.open ? "open" : "closed",
        "data-orientation": prop("orientation"),
        "data-activation-direction": contentState.activationDirection ?? undefined,
        "data-value": props.value,
        ...getDismissableLayerAttrs(contentLayer),
        style: getDismissableLayerStyle(contentLayer, { pointerEvents: true }),
        onPointerEnter(event) {
          if (event.pointerType === "touch") return
          send({ type: "CONTENT.POINTERENTER", value: props.value })
        },
        onPointerLeave(event) {
          if (event.pointerType === "touch") return
          send({ type: "CONTENT.POINTERLEAVE", value: props.value, point: { x: event.clientX, y: event.clientY } })
        },
        onKeyDown(event) {
          if (event.defaultPrevented) return

          // a nested menu's keys belong to it; the panel itself may be portaled out of the root
          const targetRootEl = getEventTarget<HTMLElement>(event)?.closest("[data-navigation-menu-root]")
          if (targetRootEl && contains(event.currentTarget, targetRootEl)) return

          const isMetaKey = event.altKey || event.ctrlKey || event.metaKey
          const isTabKey = event.key === "Tab" && !isMetaKey
          const candidates = getTabbables(event.currentTarget)

          if (isTabKey) {
            const focusedElement = scope.getActiveElement()
            const index = candidates.findIndex((candidate) => candidate === focusedElement)
            const isMovingBackwards = event.shiftKey
            const nextCandidates = isMovingBackwards
              ? candidates.slice(0, index).reverse()
              : candidates.slice(index + 1, candidates.length)

            if (dom.focusFirst(scope, nextCandidates)) {
              // prevent browser tab keydown because we've handled focus
              event.preventDefault()
            } else {
              // If we can't focus that means we're at the edges
              // Focus the trigger proxy and let the browser's Tab continue
              // to move focus to the next element in natural tab order
              dom.getTriggerProxyEl(scope, props.value)?.focus()
              return
            }
          }

          if (!isSelfTarget(event)) return

          const el = navigate(candidates, scope.getActiveElement(), {
            key: event.key,
            dir: prop("dir"),
            loop: false,
          })

          if (el) {
            el.focus()
            event.preventDefault()
            event.stopPropagation()
          }
        },
      })
    },

    getViewportPositionerProps(props = {}) {
      const rootState = getRootState()
      const positioning = prop("positioning")
      const popperStyles = getPlacementStyles({ ...positioning, placement: currentPlacement })
      const side = currentPlacement ? getPlacementSide(currentPlacement) : undefined
      return normalize.element({
        ...parts.viewportPositioner.attrs(scope.id),
        dir: prop("dir"),
        "data-orientation": rootState.orientation,
        "data-align": props.align,
        "data-placement": currentPlacement,
        "data-side": side,
        // a fresh open appears in place; only switches glide
        "data-instant": dataAttr(!isViewportPlaced),
        style: {
          ...popperStyles.floating,
          ...getTriggerEdgeStyle(side),
          ...getDismissableLayerStyle(viewportLayer),
          "--viewport-width": toPx(viewportSize?.width),
          "--viewport-height": toPx(viewportSize?.height),
          width: positioning?.sameWidth ? popperStyles.floating.width : "var(--viewport-width)",
          height: "var(--viewport-height)",
          // the box can outgrow the viewport while it resizes, so only the viewport takes the pointer
          pointerEvents: "none",
          visibility: isViewportPlaced ? undefined : "hidden",
        },
      })
    },

    getViewportState,
    getViewportProps(props = {}) {
      const viewportState = getViewportState()
      const blocked = viewportLayer?.active && viewportLayer.blocked
      return normalize.element({
        ...parts.viewport.attrs(scope.id),
        id: dom.getViewportId(scope),
        dir: prop("dir"),
        hidden: !viewportState.open,
        "data-state": viewportState.open ? "open" : "closed",
        "data-orientation": viewportState.orientation,
        "data-activation-direction": viewportState.activationDirection ?? undefined,
        "data-align": props.align,
        "data-instant": dataAttr(!isViewportPlaced),
        ...getDismissableLayerAttrs(viewportLayer),
        style: {
          pointerEvents: !viewportState.open || blocked ? "none" : "auto",
        },
        onPointerEnter() {
          send({ type: "CONTENT.POINTERENTER" })
        },
        onPointerLeave(event) {
          if (event.pointerType === "touch") return
          send({ type: "CONTENT.POINTERLEAVE", point: { x: event.clientX, y: event.clientY } })
        },
      })
    },

    getItemState,

    getItemIndicatorProps(props) {
      const itemState = getItemState(props)
      return normalize.element({
        ...parts.itemIndicator.attrs(scope.id),
        "aria-hidden": true,
        dir: prop("dir"),
        hidden: !itemState.selected,
        "data-state": itemState.selected ? "open" : "closed",
        "data-orientation": prop("orientation"),
        "data-value": props.value,
      })
    },
  }
}

/**
 * On the top and left sides, the glide moves the edge facing the trigger and the size changes behind it.
 * Otherwise that edge would jump when the size snaps while the position transitions.
 */
function getTriggerEdgeStyle(side: PlacementSide | undefined) {
  if (side === "left") {
    return { transform: "translate3d(calc(var(--x) + var(--viewport-width)), var(--y), 0)", translate: "-100% 0" }
  }
  if (side === "top") {
    return { transform: "translate3d(var(--x), calc(var(--y) + var(--viewport-height)), 0)", translate: "0 -100%" }
  }
}
