import { contains, isHTMLElement } from "../node"
import { whenNode } from "../when-node"
import {
  trackInteractOutside,
  type FocusOutsideEvent,
  type InteractOutsideHandlers,
  type PointerDownOutsideEvent,
} from "../interact-outside"
import type { TeardownReason } from "@zag-js/types"
import type { MaybeFunction } from "@zag-js/utils/functions"
import { warn } from "@zag-js/utils/guard"
import { trackEscapeKeydown } from "./escape-keydown"
import {
  isPointerBlocking,
  layerStack,
  type Layer,
  type LayerDismissEvent,
  type LayerSnapshot,
  type LayerType,
} from "./layer-stack"
import { disablePointerEventsOutside, syncPointerEvents } from "./pointer-event-outside"

type MaybeElement = HTMLElement | null
type Container = MaybeElement | Array<MaybeElement>
type NodeOrFn = MaybeFunction<MaybeElement>

export interface DismissableElementHandlers extends InteractOutsideHandlers {
  /** Function called when the escape key is pressed */
  onEscapeKeyDown?: ((event: KeyboardEvent) => void) | undefined
  /** Function called when this layer is closed due to a parent layer being closed */
  onRequestDismiss?: ((event: LayerDismissEvent) => void) | undefined
}

export interface PersistentElementOptions {
  /** Elements that keep pointer events and don't trigger a dismiss. */
  persistentElements?: Array<() => Element | null> | undefined
}

export interface DismissableElementOptions extends DismissableElementHandlers, PersistentElementOptions {
  /** Function called when the layer's position or nesting state changes. */
  onLayerChange: (snapshot: LayerSnapshot) => void
  /** Whether to log debug information */
  debug?: boolean | undefined
  /** Whether to block pointer events outside the dismissable element */
  pointerBlocking?: boolean | (() => boolean) | undefined
  /** Function called when the dismissable element is dismissed, with the event that caused it */
  onDismiss: (event?: KeyboardEvent | PointerDownOutsideEvent | FocusOutsideEvent) => void
  /** Exclude containers from the interact outside event */
  exclude?: MaybeFunction<Container> | undefined
  /** Defer the interact outside event to the next frame */
  defer?: boolean | undefined
  /** The root the node is queried from, observed while the node is deferred */
  getRootNode?: (() => Node) | undefined
  /** Whether to warn when the node is `null` or `undefined` */
  warnOnMissingNode?: boolean | undefined
  /** The type of layer being tracked */
  type?: LayerType | undefined
  /** Groups this layer with its peers, so closing one does not dismiss the other. */
  group?: string | undefined
  /** Lets another layer name this one as its parent */
  id?: string | undefined
  /** The owner layer's id, or `null` for top level. Omitted, it's inferred from the opener */
  parentId?: string | null | undefined
  /** The element that opened this layer. When given, it alone decides the inferred owner */
  getOpeningElement?: (() => Element | null | undefined) | undefined
}

function trackDismissableElementImpl(
  node: HTMLElement,
  options: DismissableElementOptions,
  openingEl: Element | null | undefined,
) {
  const {
    onDismiss,
    onRequestDismiss,
    pointerBlocking,
    exclude: excludeContainers,
    debug,
    type = "dialog",
    group,
    onLayerChange,
  } = options

  const resolveExcluded = () => {
    const containers = typeof excludeContainers === "function" ? excludeContainers() : excludeContainers
    return Array.isArray(containers) ? containers : [containers]
  }

  // Not the focused element: a menu opens on pointerdown while focus is still in an open sibling
  const triggers = resolveExcluded().filter(Boolean)
  // the topmost fallback is only for callers that don't track the opener
  const opener = openingEl?.isConnected ? openingEl : undefined
  const origins = options.getOpeningElement ? [opener ?? node] : triggers.length ? [node, ...triggers] : undefined

  const layer: Layer = {
    id: options.id,
    parentId: options.parentId,
    dismiss: onDismiss,
    node,
    type,
    group,
    pointerBlocking,
    requestDismiss: onRequestDismiss,
    onLayerChange,
    origins,
  }

  layerStack.add(layer)

  function onPointerDownOutside(event: PointerDownOutsideEvent) {
    const { target } = event.detail
    if (layerStack.isBelowPointerBlockingLayer(node) || layerStack.isInPersistentLayer(target)) return
    options.onPointerDownOutside?.(event)
    options.onInteractOutside?.(event)
    if (event.defaultPrevented) return
    if (debug) {
      console.log("onPointerDownOutside:", event.detail.originalEvent)
    }
    onDismiss?.(event)
  }

  function onFocusOutside(event: FocusOutsideEvent) {
    const { target } = event.detail
    if (layerStack.isInPersistentLayer(target) || layerStack.isClosingAncestor(node)) return
    options.onFocusOutside?.(event)
    options.onInteractOutside?.(event)
    if (event.defaultPrevented) return
    if (debug) {
      console.log("onFocusOutside:", event.detail.originalEvent)
    }
    onDismiss?.(event)
  }

  function onEscapeKeyDown(event: KeyboardEvent) {
    if (!layerStack.isTopMost(node)) return
    options.onEscapeKeyDown?.(event)
    if (!event.defaultPrevented && onDismiss) {
      event.preventDefault()
      onDismiss(event)
    }
  }

  function exclude(target: Element) {
    const _containers = resolveExcluded()
    const persistentElements = options.persistentElements?.map((fn) => fn()).filter(isHTMLElement)
    if (persistentElements) _containers.push(...persistentElements)
    return _containers.some((node) => contains(node, target)) || layerStack.isInNestedLayer(node, target)
  }

  const cleanups = [
    isPointerBlocking(layer) ? disablePointerEventsOutside(node, options.persistentElements) : undefined,
    trackEscapeKeydown(node, onEscapeKeyDown),
    trackInteractOutside(node, { exclude, onFocusOutside, onPointerDownOutside, defer: options.defer }),
  ]

  // A "restart" re-adds the layer, keeping descendants
  return (reason?: TeardownReason) => {
    layerStack.remove(node!, { reattach: reason === "restart" })
    cleanups.forEach((fn) => fn?.())
  }
}

export function trackDismissableElement(nodeOrFn: NodeOrFn, options: DismissableElementOptions) {
  const { warnOnMissingNode = true } = options
  // read before deferred registration, when the opener may be gone
  const openingEl = options.getOpeningElement?.()
  // `defer` only gates node resolution, so registration isn't delayed further
  return whenNode<HTMLElement, [TeardownReason?]>(
    nodeOrFn,
    (node) => trackDismissableElementImpl(node, options, openingEl),
    {
      defer: options.defer,
      getRootNode: options.getRootNode,
      onMissing: warnOnMissingNode ? () => warn("[zag-js > dismissable] node is `null` or `undefined`") : undefined,
    },
  )
}

/** Whether `target` is inside a layer opened from within `node`, such as a menu opened from a popover */
export function isInNestedLayer(node: HTMLElement | null | undefined, target: EventTarget | null) {
  return !!node && layerStack.isInNestedLayer(node, target)
}

/**
 * Keeps a surface like a toast region usable over every popup: pressing or focusing it never dismisses one, and a modal
 * popup leaves it clickable, out of its inert walk and reachable by focus.
 */
export function trackPersistentLayer(
  nodeOrFn: NodeOrFn,
  options: Pick<DismissableElementOptions, "defer" | "getRootNode"> = {},
) {
  return whenNode(
    nodeOrFn,
    (node) => {
      layerStack.addPersistentLayer(node)
      syncPointerEvents(node)
      return () => {
        layerStack.removePersistentLayer(node)
        syncPointerEvents(node)
      }
    },
    {
      defer: options.defer,
      getRootNode: options.getRootNode,
      onMissing: () => warn("[zag-js > dismissable] persistent layer node is `null` or `undefined`"),
    },
  )
}
