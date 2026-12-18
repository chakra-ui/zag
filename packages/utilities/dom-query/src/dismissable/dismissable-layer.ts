import { contains, isHTMLElement } from "../node"
import { whenNode } from "../when-node"
import { trackInteractOutside, type InteractOutsideDetails } from "../interact-outside"
import type { TeardownReason } from "@zag-js/types"
import type { MaybeFunction } from "@zag-js/utils/functions"
import { warn } from "@zag-js/utils/guard"
import {
  getDismissDetails,
  getOutsideDismissDetails,
  isDismissable,
  type DismissableOptions,
  type LayerDismissDetails,
} from "./dismiss-reason"
import { syncCloseWatcher } from "./close-watcher"
import { trackEscapeKeydown } from "./escape-keydown"
import { isPointerBlocking, layerStack, type Layer, type LayerSnapshot, type LayerType } from "./layer-stack"
import { disablePointerEventsOutside, syncPointerEvents } from "./pointer-event-outside"

type MaybeElement = HTMLElement | null
type Container = MaybeElement | Array<MaybeElement>
type NodeOrFn = MaybeFunction<MaybeElement>

export interface PersistentElementOptions {
  /** Elements that keep pointer events and don't trigger a dismiss. */
  persistentElements?: Array<() => Element | null> | undefined
}

export interface DismissableElementOptions extends DismissableOptions, PersistentElementOptions {
  /** Called with the layer's snapshot when its stack position or nesting changes */
  onLayerChange: (snapshot: LayerSnapshot) => void
  /**
   * Whether to log the events that dismiss the layer
   * @default false
   */
  debug?: boolean | undefined
  /**
   * Whether to block pointer events outside the layer, as a modal does
   * @default false
   */
  pointerBlocking?: boolean | (() => boolean) | undefined
  /**
   * Whether Android's Back closes it, through the browser's `CloseWatcher`, with reason `"close-watcher"`. Only the
   * topmost such layer closes. Off when `dismissable` is `false`, so Back navigates instead. A `dismissable` function
   * can refuse it only after the user has interacted with the page
   * @default false
   */
  closeWatcher?: boolean | undefined
  /** Called when a dismissal goes through, after `dismissable` allowed it. Close the element here */
  onDismiss: (details: LayerDismissDetails) => void
  /** Elements, or a function returning them, that don't count as outside */
  exclude?: MaybeFunction<Container> | undefined
  /**
   * Whether to wait for the node to mount, up to a frame, before resolving it and listening
   * @default false
   */
  defer?: boolean | undefined
  /** The root the node is queried from, observed while the node is deferred */
  getRootNode?: (() => Node) | undefined
  /**
   * Whether to warn when the node is `null` or `undefined`
   * @default true
   */
  warnOnMissingNode?: boolean | undefined
  /**
   * The layer type. Only layers of the same type count as nested.
   * @default "dialog"
   */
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
    isDismissable: (details) => isDismissable(options.dismissable, details),
    dismiss: onDismiss,
    node,
    type,
    group,
    pointerBlocking,
    closeWatcher: options.closeWatcher && options.dismissable !== false,
    onLayerChange,
    origins,
  }

  layerStack.add(layer)
  const win = node.ownerDocument.defaultView
  if (layer.closeWatcher) syncCloseWatcher(win)

  function onInteractOutside(outside: InteractOutsideDetails) {
    const { target } = outside
    if (layerStack.isInPersistentLayer(target)) return
    if (outside.type === "pointer" && layerStack.isBelowPointerBlockingLayer(node)) return
    if (outside.type === "focus" && layerStack.isClosingAncestor(node)) return
    const details = getOutsideDismissDetails(outside)
    if (!isDismissable(options.dismissable, details)) return
    if (debug) console.log("[dismissable]", details.reason, details.event)
    onDismiss(details)
  }

  function onEscapeKeyDown(event: KeyboardEvent) {
    // a layer that already took this press may have closed, leaving this one topmost
    if (event.defaultPrevented || !layerStack.isTopMost(node)) return
    const details = getDismissDetails("escape-key", event)
    if (!isDismissable(options.dismissable, details)) return
    event.preventDefault()
    if (debug) console.log("[dismissable]", details.reason, details.event)
    onDismiss(details)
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
    trackInteractOutside(node, { exclude, onInteractOutside, defer: options.defer }),
  ]

  // A "restart" re-adds the layer, keeping descendants
  return (reason?: TeardownReason) => {
    layerStack.remove(node!, { reattach: reason === "restart" })
    // A restart re-adds it at once, so the watcher stays
    if (layer.closeWatcher && reason !== "restart") syncCloseWatcher(win)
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

export type PersistentLayerOptions = Pick<DismissableElementOptions, "defer" | "getRootNode">

/**
 * Keeps a surface like a toast region usable over every popup: pressing or focusing it never dismisses one, and a modal
 * popup leaves it clickable, out of its inert walk and reachable by focus.
 */
export function trackPersistentLayer(nodeOrFn: NodeOrFn, options: PersistentLayerOptions = {}) {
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
