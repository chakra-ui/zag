import { addDomEvent, isContextMenuEvent, isShadowRoot, isTouchDevice } from "@zag-js/dom-query"
import {
  AnimationFrame,
  contains,
  getDocument,
  getEventTarget,
  getNearestOverflowAncestor,
  getWindow,
  isControlledElement,
  isFocusable,
  isHTMLElement,
} from "@zag-js/dom-query"
import { callAll, noop } from "@zag-js/utils"
import { getParentWindow, getWindowFrames } from "./frame-utils"

export interface InteractOutsideHandlers {
  /**
   * Function called when the pointer is pressed down outside the component
   */
  onPointerDownOutside?: ((event: PointerDownOutsideEvent) => void) | undefined
  /**
   * Function called when the focus is moved outside the component
   */
  onFocusOutside?: ((event: FocusOutsideEvent) => void) | undefined
  /**
   * Function called when an interaction happens outside the component
   */
  onInteractOutside?: ((event: InteractOutsideEvent) => void) | undefined
}

export interface InteractOutsideOptions extends InteractOutsideHandlers {
  exclude?: ((target: HTMLElement) => boolean) | undefined
  defer?: boolean | undefined
  /**
   * Default: `true`. If `true`, the interact outside detection will recursively include elements
   * that are controlled by elements within the trap via `aria-controls`. Only elements
   * with `aria-expanded="true"` and interactive container roles (menu, listbox, dialog, etc.)
   * will be included. This allows nested menus, select dropdowns, and other portalled
   * content to remain within the interaction boundary.
   */
  followControlledElements?: boolean | undefined
}

export interface EventDetails<T> {
  originalEvent: T
  contextmenu: boolean
  focusable: boolean
  target: EventTarget
}

const POINTER_OUTSIDE_EVENT = "pointerdown.outside"
const FOCUS_OUTSIDE_EVENT = "focus.outside"
const KEY_TYPES = ["keydown", "keyup"] as const

export type PointerDownOutsideEvent = CustomEvent<EventDetails<PointerEvent>>

export type FocusOutsideEvent = CustomEvent<EventDetails<FocusEvent>>

export type InteractOutsideEvent = PointerDownOutsideEvent | FocusOutsideEvent

export type MaybeElement = HTMLElement | null | undefined
export type NodeOrFn = MaybeElement | (() => MaybeElement)

function isComposedPathFocusable(composedPath: EventTarget[]) {
  for (const node of composedPath) {
    if (isHTMLElement(node) && isFocusable(node)) return true
  }
  return false
}

const isPointerEvent = (event: Event): event is PointerEvent => "clientY" in event

const getNow = () => performance.timeOrigin + performance.now()

// Input that began before tracking started belongs to the gesture that opened the component
function isEventBefore(event: Event, startedAt: number, win: Window) {
  if (!event.timeStamp) return false
  // Frame events are timed from their own window's origin
  const view = (event as UIEvent).view ?? win
  return view.performance.timeOrigin + event.timeStamp < startedAt
}

function isEventPointWithin(node: MaybeElement, event: Event) {
  if (!isPointerEvent(event) || !node) return false

  const rect = node.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return false

  return (
    rect.top <= event.clientY &&
    event.clientY <= rect.top + rect.height &&
    rect.left <= event.clientX &&
    event.clientX <= rect.left + rect.width
  )
}

function isPointInRect(rect: { x: number; y: number; width: number; height: number }, point: { x: number; y: number }) {
  return rect.y <= point.y && point.y <= rect.y + rect.height && rect.x <= point.x && point.x <= rect.x + rect.width
}

function isEventWithinScrollbar(event: Event, ancestor: HTMLElement): boolean {
  if (!ancestor || !isPointerEvent(event)) return false

  const isScrollableY = ancestor.scrollHeight > ancestor.clientHeight
  const onScrollbarY = isScrollableY && event.clientX > ancestor.offsetLeft + ancestor.clientWidth

  const isScrollableX = ancestor.scrollWidth > ancestor.clientWidth
  const onScrollbarX = isScrollableX && event.clientY > ancestor.offsetTop + ancestor.clientHeight

  const rect = {
    x: ancestor.offsetLeft,
    y: ancestor.offsetTop,
    width: ancestor.clientWidth + (isScrollableY ? 16 : 0),
    height: ancestor.clientHeight + (isScrollableX ? 16 : 0),
  }

  const point = {
    x: event.clientX,
    y: event.clientY,
  }

  if (!isPointInRect(rect, point)) return false

  return onScrollbarY || onScrollbarX
}

interface TrackState {
  /** When tracking started, to skip the gesture that opened the component */
  startedAt: number
  /** Whether the component is still opening: focus moves count only if Tab made them */
  opening: boolean
}

function trackInteractOutsideImpl(node: MaybeElement, options: InteractOutsideOptions, state: TrackState) {
  const { startedAt } = state
  const {
    exclude,
    onFocusOutside,
    onPointerDownOutside,
    onInteractOutside,
    defer,
    followControlledElements = true,
  } = options

  if (!node) return

  const doc = getDocument(node)
  const win = getWindow(node)
  const frames = getWindowFrames(win)
  const parentWin = getParentWindow(win)

  function isEventOutside(event: Event, target: EventTarget | null): boolean {
    if (!isHTMLElement(target)) return false

    // ignore disconnected nodes (removed from DOM)
    if (!target.isConnected) return false

    // ignore nodes that are inside the component
    if (contains(node, target)) return false

    // Ex: password manager selection
    if (isEventPointWithin(node, event)) return false

    // Check if target is within a controlled element that should be considered "inside"
    if (followControlledElements && isControlledElement(node!, target)) return false

    // Ex: page content that is scrollable
    const triggerEl = doc.querySelector(`[aria-controls="${node!.id}"]`)
    if (triggerEl) {
      const triggerAncestor = getNearestOverflowAncestor(triggerEl)
      if (isEventWithinScrollbar(event, triggerAncestor)) return false
    }

    // Ex: dialog positioner that is scrollable
    const nodeAncestor = getNearestOverflowAncestor(node!)
    if (isEventWithinScrollbar(event, nodeAncestor)) return false

    // Custom exclude function
    return !exclude?.(target)
  }

  const pointerdownCleanups: Set<VoidFunction> = new Set()
  const pointerFrames: Set<AnimationFrame> = new Set()

  const isInShadowRoot = isShadowRoot(node?.getRootNode())

  let isPointerDown = false

  function onPointerDown(event: PointerEvent) {
    // The press that opened the component isn't outside
    if (isEventBefore(event, startedAt, win)) return
    // A new press ends any tap still waiting for its click, and any Tab gesture
    clearPendingClick()
    tabKeydown = null
    isPointerDown = true
    const onPointerUp = () => {
      isPointerDown = false
    }
    doc.addEventListener("pointerup", onPointerUp, { once: true })
    win.addEventListener("pointerup", onPointerUp, { once: true })

    // Read during dispatch: the composed path is empty and the target retargeted afterwards
    const pointerTarget = getEventTarget<HTMLElement>(event)
    // Read at press: a nested layer the press closes may leave before the check runs
    const pressExcluded = isHTMLElement(pointerTarget) && !!exclude?.(pointerTarget)

    function handler(clickEvent?: MouseEvent) {
      const evt = clickEvent ?? event
      const composedPath = evt?.composedPath?.() ?? [evt?.target]
      const target = isInShadowRoot ? composedPath[0] : pointerTarget
      const check = () => {
        if (!pressExcluded) firePointerOutside(event, evt, target, composedPath)
      }
      if (!defer || isTouchDevice()) return check()
      const frame = AnimationFrame.create()
      pointerFrames.add(frame)
      frame.request(() => {
        pointerFrames.delete(frame)
        check()
      }, win)
    }

    if (event.pointerType === "touch") {
      waitForClick(handler)
    } else {
      handler()
    }
  }

  function clearPendingClick() {
    pointerdownCleanups.forEach((fn) => fn())
    pointerdownCleanups.clear()
  }

  function waitForClick(handler: (event: MouseEvent) => void) {
    clearPendingClick()
    // wait for the click on the document and all frame documents
    pointerdownCleanups.add(addDomEvent(doc, "click", handler, { once: true }))
    pointerdownCleanups.add(parentWin.addEventListener("click", handler, { once: true }))
    pointerdownCleanups.add(frames.addEventListener("click", handler, { once: true }))
  }

  function firePointerOutside(
    event: PointerEvent,
    originalEvent: PointerEvent | MouseEvent,
    target: EventTarget | null,
    composedPath: EventTarget[],
  ) {
    if (!node || !isEventOutside(event, target)) return

    if (onPointerDownOutside || onInteractOutside) {
      const handler = callAll(onPointerDownOutside, onInteractOutside) as EventListener
      node.addEventListener(POINTER_OUTSIDE_EVENT, handler, { once: true })
    }

    fireCustomEvent(node, POINTER_OUTSIDE_EVENT, {
      bubbles: false,
      cancelable: true,
      detail: {
        originalEvent,
        contextmenu: isContextMenuEvent(originalEvent),
        focusable: isComposedPathFocusable(composedPath),
        target,
      },
    })
  }

  // While a deferred component opens, code may move focus (e.g. back to a trigger); only Tab counts
  let opening = state.opening
  // The Tab still held down; a prevented one moves no focus
  let tabKeydown: KeyboardEvent | null = null
  const openingFrame = AnimationFrame.create()
  const keyCleanups: VoidFunction[] = []

  function onOpeningKey(event: KeyboardEvent) {
    if (isEventBefore(event, startedAt, win)) return
    tabKeydown = event.type === "keydown" && event.key === "Tab" ? event : null
  }

  function stopOpening() {
    opening = false
    tabKeydown = null
    keyCleanups.forEach((fn) => fn())
    keyCleanups.length = 0
  }

  const isTabFocus = () => !!tabKeydown && !tabKeydown.defaultPrevented

  const focusFrame = AnimationFrame.create()

  function onFocusin(event: FocusEvent) {
    // Skip focusin events during pointer interactions.
    // Safari doesn't focus buttons on pointerdown, which can cause
    // focusin-based dismissal to race with pointer-based interactions.
    if (isPointerDown) return
    if (opening && !isTabFocus()) return
    const composedPath = event?.composedPath?.() ?? [event?.target]
    const target = (isInShadowRoot ? composedPath[0] : getEventTarget<HTMLElement>(event)) as HTMLElement | null
    // A newer focusin replaces the pending check
    if (defer) focusFrame.request(() => fireFocusOutside(event, target), win)
    else fireFocusOutside(event, target)
  }

  function fireFocusOutside(event: FocusEvent, target: HTMLElement | null) {
    if (!node || !isEventOutside(event, target)) return

    if (onFocusOutside || onInteractOutside) {
      const handler = callAll(onFocusOutside, onInteractOutside) as EventListener
      node.addEventListener(FOCUS_OUTSIDE_EVENT, handler, { once: true })
    }

    fireCustomEvent(node, FOCUS_OUTSIDE_EVENT, {
      bubbles: false,
      cancelable: true,
      detail: {
        originalEvent: event,
        contextmenu: false,
        focusable: isFocusable(target),
        target,
      },
    })
  }

  const cleanups = new Set<VoidFunction>()

  cleanups.add(addDomEvent(doc, "pointerdown", onPointerDown, true))
  cleanups.add(parentWin.addEventListener("pointerdown", onPointerDown, true))
  cleanups.add(frames.addEventListener("pointerdown", onPointerDown, true))
  // A canceled touch (e.g. a scroll) gets no click
  cleanups.add(addDomEvent(doc, "pointercancel", clearPendingClick, true))
  cleanups.add(parentWin.addEventListener("pointercancel", clearPendingClick, true))
  cleanups.add(frames.addEventListener("pointercancel", clearPendingClick, true))

  if (!isTouchDevice()) {
    cleanups.add(addDomEvent(doc, "focusin", onFocusin, true))
    cleanups.add(parentWin.addEventListener("focusin", onFocusin, true))
    cleanups.add(frames.addEventListener("focusin", onFocusin, true))
  }

  // Keys matter only while opening
  if (opening) {
    KEY_TYPES.forEach((type) => {
      keyCleanups.push(addDomEvent(doc, type, onOpeningKey, true))
      keyCleanups.push(parentWin.addEventListener(type, onOpeningKey, true))
      keyCleanups.push(frames.addEventListener(type, onOpeningKey, true))
    })
    openingFrame.request(stopOpening, win)
  }

  return () => {
    openingFrame.cancel()
    stopOpening()
    focusFrame.cancel()
    pointerFrames.forEach((frame) => frame.cancel())
    pointerFrames.clear()
    clearPendingClick()
    cleanups.forEach((fn) => fn())
  }
}

export function trackInteractOutside(nodeOrFn: NodeOrFn, options: InteractOutsideOptions) {
  const startedAt = getNow()

  // A getter may return a node the framework replaces on commit: resolve it a frame later
  if (typeof nodeOrFn === "function" && options.defer) {
    const nodeFrame = AnimationFrame.create()
    // Cancelling the frame also runs the cleanup it returned
    nodeFrame.request(
      () => trackInteractOutsideImpl(nodeOrFn(), options, { startedAt, opening: false }),
      getWindow(nodeOrFn()),
    )
    return nodeFrame.cleanup
  }

  const node = typeof nodeOrFn === "function" ? nodeOrFn() : nodeOrFn
  return trackInteractOutsideImpl(node, options, { startedAt, opening: !!options.defer }) ?? noop
}

function fireCustomEvent(el: HTMLElement, type: string, init?: CustomEventInit) {
  const win = el.ownerDocument.defaultView || window
  const event = new win.CustomEvent(type, init)
  return el.dispatchEvent(event)
}
