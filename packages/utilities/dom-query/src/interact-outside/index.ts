import { escapeSelectorValue } from "../query"
import { containsPoint } from "@zag-js/utils/geometry"
import { isControlledElement } from "../controller"
import { addDomEvent, addGlobalEvent, getEventTarget } from "../event"
import { isContextMenuEvent } from "../pointer"
import { contains, getDocument, getWindow, isHTMLElement, isShadowRoot } from "../node"
import { isTouchDevice } from "../platform"
import { AnimationFrame } from "../raf"
import { isFocusable } from "../tabbable/tabbable"
import { getNearestOverflowAncestor } from "../scroll"
import { getParentWindow, getWindowFrames } from "./frame-utils"

interface OutsideDetails {
  /** The element pressed or focused outside */
  target: EventTarget | null
  /** Whether the target takes focus itself */
  focusable: boolean
  /** Whether the press opens a context menu */
  contextmenu: boolean
  preventDefault: () => void
  readonly defaultPrevented: boolean
}

export interface PointerOutsideDetails extends OutsideDetails {
  type: "pointer"
  /** The press, or a touch's click */
  event: PointerEvent | MouseEvent
}

export interface FocusOutsideDetails extends OutsideDetails {
  type: "focus"
  event: FocusEvent
}

/** Narrow on `type` to get the matching event */
export type InteractOutsideDetails = PointerOutsideDetails | FocusOutsideDetails

export interface InteractOutsideOptions {
  /** Called when a pointer press or focus change happens outside the node */
  onInteractOutside?: ((details: InteractOutsideDetails) => void) | undefined
  exclude?: ((target: HTMLElement) => boolean) | undefined
  defer?: boolean | undefined
  /**
   * Whether expanded `aria-controls` targets with container roles (menu, listbox, dialog, etc.)
   * count as inside, so portalled nested content doesn't trigger an outside interaction.
   * @default true
   */
  followControlledElements?: boolean | undefined
}

export type MaybeElement = HTMLElement | null | undefined
export type NodeOrFn = MaybeElement | (() => MaybeElement)

type InteractPhase = "idle" | "pressed"

type InteractInput =
  | { type: "POINTER_DOWN"; event: PointerEvent }
  | { type: "POINTER_UP" }
  | { type: "POINTER_CANCEL" }
  | { type: "KEY"; event: KeyboardEvent }
  | { type: "OPENED" }
  | { type: "CLICK"; pressEvent: PointerEvent; pressTarget: EventTarget | null; event: MouseEvent }
  | { type: "FOCUS_IN"; event: FocusEvent }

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

interface TrackState {
  /** When tracking started, to skip the gesture that opened the component */
  startedAt: number
  /** Whether the component is still opening: focus moves count only if Tab made them */
  opening: boolean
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

  if (!containsPoint(rect, point)) return false

  return onScrollbarY || onScrollbarX
}

function trackInteractOutsideImpl(node: MaybeElement, options: InteractOutsideOptions, track: TrackState) {
  const { exclude, onInteractOutside, defer, followControlledElements = true } = options
  const { startedAt } = track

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
    const triggerEl = doc.querySelector<HTMLElement>(`[aria-controls~="${escapeSelectorValue(node!.id)}"]`)
    if (triggerEl) {
      const triggerAncestor = getNearestOverflowAncestor(triggerEl)
      if (isEventWithinScrollbar(event, triggerAncestor)) return false
    }

    // Ex: dialog positioner that is scrollable
    const nodeAncestor = getNearestOverflowAncestor(node!)
    if (isEventWithinScrollbar(event, nodeAncestor)) return false

    return !exclude?.(target)
  }

  function isExcluded(target: EventTarget | null) {
    return isHTMLElement(target) && !!exclude?.(target)
  }

  const isInShadowRoot = isShadowRoot(node.getRootNode())
  const pointerFrame = AnimationFrame.create()
  const focusFrame = AnimationFrame.create()
  const openingFrame = AnimationFrame.create()

  /* -----------------------------------------------------------------------------
   * State
   * -----------------------------------------------------------------------------*/

  const state = {
    phase: "idle" as InteractPhase,
    clickCleanups: [] as VoidFunction[],
    // read at press: a nested layer the press closes leaves the stack before the check runs
    pressExcluded: false,
    // code may move focus while the component opens (e.g. back to a trigger); only Tab counts then
    opening: track.opening,
    // the Tab still held down; a prevented one moves no focus
    tabKeydown: null as KeyboardEvent | null,
    keyCleanups: [] as VoidFunction[],
  }

  /* -----------------------------------------------------------------------------
   * Transitions: every input goes through here
   * -----------------------------------------------------------------------------*/

  function send(input: InteractInput) {
    switch (input.type) {
      case "POINTER_DOWN":
        state.phase = "pressed"
        state.tabKeydown = null
        // a new press ends any tap still waiting for its click
        clearClick()
        state.pressExcluded = isExcluded(getEventTarget(input.event))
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

      case "KEY":
        state.tabKeydown = input.event.type === "keydown" && input.event.key === "Tab" ? input.event : null
        return

      case "OPENED":
        state.opening = false
        state.tabKeydown = null
        state.keyCleanups.forEach((fn) => fn())
        state.keyCleanups = []
        return

      case "FOCUS_IN":
        // Safari doesn't focus buttons on pointerdown, so focusin dismissal would race the pointer path
        if (state.phase === "pressed") return
        if (state.opening && !isTabFocus()) return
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

  function isTabFocus() {
    return !!state.tabKeydown && !state.tabKeydown.defaultPrevented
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
    const schedule = defer && !isTouchDevice() ? (fn: VoidFunction) => pointerFrame.request(fn, win) : run
    const pressExcluded = state.pressExcluded

    schedule(() => {
      if (pressExcluded || !isEventOutside(pressEvent, target)) return
      const details = createDetails<PointerOutsideDetails>("pointer", evt, target)
      details.contextmenu = isContextMenuEvent(evt)
      details.focusable = isComposedPathFocusable(composedPath)
      onInteractOutside?.(details)
    })
  }

  function reportFocus(event: FocusEvent) {
    // a newer focusin replaces the pending check
    const composedPath = event?.composedPath?.() ?? [event?.target]
    const target = isInShadowRoot ? composedPath[0] : getEventTarget(event)
    const schedule = defer ? (fn: VoidFunction) => focusFrame.request(fn, win) : run

    schedule(() => {
      if (!isEventOutside(event, target)) return
      const details = createDetails<FocusOutsideDetails>("focus", event, target)
      details.focusable = isFocusable(target)
      onInteractOutside?.(details)
    })
  }

  /* -----------------------------------------------------------------------------
   * Listeners: they only turn DOM events into inputs
   * -----------------------------------------------------------------------------*/

  const onPointerDown = (event: PointerEvent) => {
    // the press that opened the component isn't outside
    if (isEventBefore(event, startedAt, win)) return
    send({ type: "POINTER_DOWN", event })
  }
  const onPointerUp = () => send({ type: "POINTER_UP" })
  const onPointerCancel = () => send({ type: "POINTER_CANCEL" })
  const onFocusIn = (event: FocusEvent) => send({ type: "FOCUS_IN", event })
  const onKey = (event: KeyboardEvent) => {
    if (isEventBefore(event, startedAt, win)) return
    send({ type: "KEY", event })
  }

  // Listen at once and defer only the check, so input right after opening isn't missed
  const cleanups: VoidFunction[] = [
    addDomEvent(doc, "pointerdown", onPointerDown, true),
    parentWin.addEventListener("pointerdown", onPointerDown, true),
    frames.addEventListener("pointerdown", onPointerDown, true),
    addDomEvent(doc, "pointerup", onPointerUp),
    addDomEvent(win, "pointerup", onPointerUp),
    addDomEvent(doc, "pointercancel", onPointerCancel),
    addDomEvent(win, "pointercancel", onPointerCancel),
  ]

  // Keys matter only while opening; open layers share the document's listener
  if (state.opening) {
    state.keyCleanups = [
      addGlobalEvent(doc, "keydown", onKey, { capture: true }),
      addGlobalEvent(doc, "keyup", onKey, { capture: true }),
      parentWin.addEventListener("keydown", onKey, true),
      parentWin.addEventListener("keyup", onKey, true),
      frames.addEventListener("keydown", onKey, true),
      frames.addEventListener("keyup", onKey, true),
    ]
    openingFrame.request(() => send({ type: "OPENED" }), win)
  }

  if (!isTouchDevice()) {
    cleanups.push(
      addDomEvent(doc, "focusin", onFocusIn, true),
      parentWin.addEventListener("focusin", onFocusIn, true),
      frames.addEventListener("focusin", onFocusIn, true),
    )
  }

  return () => {
    openingFrame.cancel()
    send({ type: "OPENED" })
    pointerFrame.cancel()
    focusFrame.cancel()
    clearClick()
    cleanups.forEach((fn) => fn())
  }
}

function run(fn: VoidFunction) {
  fn()
}

function createDetails<T extends InteractOutsideDetails>(
  type: T["type"],
  event: T["event"],
  target: EventTarget | null,
): T {
  let prevented = false
  return {
    type,
    event,
    target,
    focusable: false,
    contextmenu: false,
    preventDefault() {
      prevented = true
    },
    get defaultPrevented() {
      return prevented
    },
  } as T
}

export function trackInteractOutside(nodeOrFn: NodeOrFn, options: InteractOutsideOptions): VoidFunction {
  const startedAt = getNow()

  // A getter may return a node the framework replaces on commit: resolve it a frame later
  if (typeof nodeOrFn === "function" && options.defer) {
    const nodeFrame = AnimationFrame.create()
    // cancelling the frame also runs the cleanup it returned
    nodeFrame.request(
      () => trackInteractOutsideImpl(nodeOrFn(), options, { startedAt, opening: false }),
      getWindow(nodeOrFn()),
    )
    return nodeFrame.cleanup
  }

  const node = typeof nodeOrFn === "function" ? nodeOrFn() : nodeOrFn
  return trackInteractOutsideImpl(node, options, { startedAt, opening: !!options.defer }) ?? noop
}

function noop() {}
