import { isControlledElement } from "../controller"
import { addDomEvent, dispatchCustomEvent, getEventTarget, isContextMenuEvent } from "../event"
import { contains, getDocument, getWindow, isHTMLElement, isShadowRoot } from "../node"
import { isTouchDevice } from "../platform"
import { AnimationFrame, raf } from "../raf"
import { Timeout } from "../timeout"
import { isFocusable } from "../tabbable"
import { getNearestOverflowAncestor } from "../scroll"
import { callAll } from "@zag-js/utils/functions"
import { getParentWindow, getWindowFrames } from "./frame-utils"

export interface InteractOutsideHandlers {
  /** Function called when the pointer is pressed down outside the component */
  onPointerDownOutside?: ((event: PointerDownOutsideEvent) => void) | undefined
  /** Function called when the focus is moved outside the component */
  onFocusOutside?: ((event: FocusOutsideEvent) => void) | undefined
  /** Function called when an interaction happens outside the component */
  onInteractOutside?: ((event: InteractOutsideEvent) => void) | undefined
}

export interface InteractOutsideOptions extends InteractOutsideHandlers {
  exclude?: ((target: HTMLElement) => boolean) | undefined
  defer?: boolean | undefined
  /**
   * Whether expanded `aria-controls` targets with container roles (menu, listbox, dialog, etc.)
   * count as inside, so portalled nested content doesn't trigger an outside interaction.
   * @default true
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

export type PointerDownOutsideEvent = CustomEvent<EventDetails<PointerEvent>>

export type FocusOutsideEvent = CustomEvent<EventDetails<FocusEvent>>

export type InteractOutsideEvent = PointerDownOutsideEvent | FocusOutsideEvent

export type MaybeElement = HTMLElement | null | undefined
export type NodeOrFn = MaybeElement | (() => MaybeElement)

type InteractPhase = "idle" | "pressed"

type InteractInput =
  | { type: "POINTER_DOWN"; event: PointerEvent }
  | { type: "POINTER_UP" }
  | { type: "POINTER_CANCEL" }
  | { type: "CLICK"; pressEvent: PointerEvent; pressTarget: EventTarget | null; event: MouseEvent }
  | { type: "FOCUS_IN"; event: FocusEvent }

function isComposedPathFocusable(composedPath: EventTarget[]) {
  for (const node of composedPath) {
    if (isHTMLElement(node) && isFocusable(node)) return true
  }
  return false
}

const isPointerEvent = (event: Event): event is PointerEvent => "clientY" in event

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

function trackInteractOutsideImpl(node: MaybeElement, options: InteractOutsideOptions) {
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

    if (!target.isConnected) return false

    if (contains(node, target)) return false

    // Ex: password manager selection
    if (isEventPointWithin(node, event)) return false

    if (followControlledElements && isControlledElement(node!, target)) return false

    // Ex: page content that is scrollable
    const triggerEl = doc.querySelector<HTMLElement>(`[aria-controls~="${CSS.escape(node!.id)}"]`)
    if (triggerEl) {
      const triggerAncestor = getNearestOverflowAncestor(triggerEl)
      if (isEventWithinScrollbar(event, triggerAncestor)) return false
    }

    // Ex: dialog positioner that is scrollable
    const nodeAncestor = getNearestOverflowAncestor(node!)
    if (isEventWithinScrollbar(event, nodeAncestor)) return false

    return !exclude?.(target)
  }

  const isInShadowRoot = isShadowRoot(node.getRootNode())
  const pointerFrame = AnimationFrame.create()
  const focusFrame = AnimationFrame.create()
  const timer = Timeout.create()

  /* -----------------------------------------------------------------------------
   * State
   * -----------------------------------------------------------------------------*/

  const state = {
    phase: "idle" as InteractPhase,
    clickCleanups: [] as VoidFunction[],
  }

  /* -----------------------------------------------------------------------------
   * Transitions: every input goes through here
   * -----------------------------------------------------------------------------*/

  function send(input: InteractInput) {
    switch (input.type) {
      case "POINTER_DOWN":
        state.phase = "pressed"
        // touch waits for the click, so a scroll that starts on the page doesn't dismiss
        if (input.event.pointerType === "touch") return armClick(input.event)
        return reportPointer(input.event, getEventTarget(input.event))

      case "POINTER_UP":
        state.phase = "idle"
        return

      case "POINTER_CANCEL":
        state.phase = "idle"
        clearClick()
        return

      case "CLICK":
        return reportPointer(input.pressEvent, input.pressTarget, input.event)

      case "FOCUS_IN":
        // Safari doesn't focus buttons on pointerdown, so focusin dismissal would race the pointer path
        if (state.phase === "pressed") return
        return reportFocus(input.event)
    }
  }

  /* -----------------------------------------------------------------------------
   * Steps
   * -----------------------------------------------------------------------------*/

  function armClick(pressEvent: PointerEvent) {
    clearClick()
    const pressTarget = getEventTarget(pressEvent)
    const onClick = (event: MouseEvent) => send({ type: "CLICK", pressEvent, pressTarget, event })
    state.clickCleanups = [
      addDomEvent(doc, "click", onClick, { once: true }),
      parentWin.addEventListener("click", onClick, { once: true }),
      frames.addEventListener("click", onClick, { once: true }),
    ]
  }

  function clearClick() {
    state.clickCleanups.forEach((fn) => fn())
    state.clickCleanups = []
  }

  function reportPointer(pressEvent: PointerEvent, pressTarget: EventTarget | null, clickEvent?: MouseEvent) {
    const evt = clickEvent ?? pressEvent
    // read now: a deferred check would see an empty path
    const composedPath = evt?.composedPath?.() ?? [evt?.target]
    const target = isInShadowRoot ? composedPath[0] : pressTarget
    const schedule = defer && !isTouchDevice() ? (fn: VoidFunction) => pointerFrame.request(fn) : run

    schedule(() => {
      if (!isEventOutside(pressEvent, target)) return

      if (onPointerDownOutside || onInteractOutside) {
        const handler = callAll(onPointerDownOutside, onInteractOutside) as EventListener
        node!.addEventListener(POINTER_OUTSIDE_EVENT, handler, { once: true })
      }

      dispatchCustomEvent(node!, POINTER_OUTSIDE_EVENT, {
        bubbles: false,
        cancelable: true,
        detail: {
          originalEvent: evt,
          contextmenu: isContextMenuEvent(evt),
          focusable: isComposedPathFocusable(composedPath),
          target,
        },
      })
    })
  }

  function reportFocus(event: FocusEvent) {
    // a newer focusin replaces the pending check
    const composedPath = event?.composedPath?.() ?? [event?.target]
    const target = isInShadowRoot ? composedPath[0] : getEventTarget(event)
    const schedule = defer ? (fn: VoidFunction) => focusFrame.request(fn) : run

    schedule(() => {
      if (!isEventOutside(event, target)) return

      if (onFocusOutside || onInteractOutside) {
        const handler = callAll(onFocusOutside, onInteractOutside) as EventListener
        node!.addEventListener(FOCUS_OUTSIDE_EVENT, handler, { once: true })
      }

      dispatchCustomEvent(node!, FOCUS_OUTSIDE_EVENT, {
        bubbles: false,
        cancelable: true,
        detail: {
          originalEvent: event,
          contextmenu: false,
          focusable: isFocusable(target),
          target,
        },
      })
    })
  }

  /* -----------------------------------------------------------------------------
   * Listeners: they only turn DOM events into inputs
   * -----------------------------------------------------------------------------*/

  const onPointerDown = (event: PointerEvent) => send({ type: "POINTER_DOWN", event })
  const onPointerUp = () => send({ type: "POINTER_UP" })
  const onPointerCancel = () => send({ type: "POINTER_CANCEL" })
  const onFocusIn = (event: FocusEvent) => send({ type: "FOCUS_IN", event })

  const cleanups: VoidFunction[] = []

  timer.start(0, () => {
    cleanups.push(
      addDomEvent(doc, "pointerdown", onPointerDown, true),
      parentWin.addEventListener("pointerdown", onPointerDown, true),
      frames.addEventListener("pointerdown", onPointerDown, true),
      addDomEvent(doc, "pointerup", onPointerUp),
      addDomEvent(win, "pointerup", onPointerUp),
      addDomEvent(doc, "pointercancel", onPointerCancel),
      addDomEvent(win, "pointercancel", onPointerCancel),
    )
  })

  if (!isTouchDevice()) {
    cleanups.push(
      addDomEvent(doc, "focusin", onFocusIn, true),
      parentWin.addEventListener("focusin", onFocusIn, true),
      frames.addEventListener("focusin", onFocusIn, true),
    )
  }

  return () => {
    timer.cancel()
    pointerFrame.cancel()
    focusFrame.cancel()
    clearClick()
    cleanups.forEach((fn) => fn())
  }
}

function run(fn: VoidFunction) {
  fn()
}

export function trackInteractOutside(nodeOrFn: NodeOrFn, options: InteractOutsideOptions) {
  const { defer } = options
  const func = defer ? raf : (v: any) => v()
  const cleanups: (VoidFunction | undefined)[] = []
  cleanups.push(
    func(() => {
      const node = typeof nodeOrFn === "function" ? nodeOrFn() : nodeOrFn
      cleanups.push(trackInteractOutsideImpl(node, options))
    }),
  )
  return () => {
    cleanups.forEach((fn) => fn?.())
  }
}
