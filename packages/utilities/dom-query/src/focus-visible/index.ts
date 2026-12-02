import { addDomEvent, getEventTarget } from "../event"
import { isVirtualClick } from "../pointer"
import { globalStore } from "../global-store"
import { getActiveElement } from "../focus"
import { getDocument, getWindow, isDocument, isWindow } from "../node"
import { isMac } from "../platform"

function isValidKey(e: KeyboardEvent) {
  return !(
    e.metaKey ||
    (!isMac() && e.altKey) ||
    e.ctrlKey ||
    e.key === "Control" ||
    e.key === "Shift" ||
    e.key === "Meta"
  )
}

const nonTextInputTypes = new Set(["checkbox", "radio", "range", "color", "file", "image", "button", "submit", "reset"])

const interactiveContentSelector = [
  "a[href]",
  "audio[controls]",
  "button",
  "details",
  "embed",
  "iframe",
  "img[controls]",
  "img[usemap]",
  "input",
  "select",
  "textarea",
  "video[controls]",
].join(",")

function isKeyboardFocusEvent(isTextInput: boolean, modality: Modality, e: HandlerEvent) {
  const eventTarget = e ? getEventTarget<Element>(e) : null
  const doc = getDocument(eventTarget)
  const win = getWindow(eventTarget)

  // Keys that move focus into a text input rely on the caller's isTextInput, checked against activeElement
  const activeElement = getActiveElement(doc)
  isTextInput =
    isTextInput ||
    (activeElement instanceof win.HTMLInputElement && !nonTextInputTypes.has(activeElement?.type)) ||
    activeElement instanceof win.HTMLTextAreaElement ||
    (activeElement instanceof win.HTMLElement && activeElement.isContentEditable)

  return !(
    isTextInput &&
    modality === "keyboard" &&
    e instanceof win.KeyboardEvent &&
    !Reflect.has(FOCUS_VISIBLE_INPUT_KEYS, e.key)
  )
}

export type Modality = "keyboard" | "pointer" | "virtual"

type RootNode = Document | ShadowRoot | Node

type HandlerEvent = PointerEvent | MouseEvent | KeyboardEvent | FocusEvent | null

type Handler = (modality: Modality, e: HandlerEvent) => void

interface GlobalListenerData {
  /** Unset when the prototype's `focus` could not be read */
  focus: VoidFunction | undefined
  /** The unreadable accessor to restore */
  descriptor?: PropertyDescriptor | undefined
  cleanup?: VoidFunction | undefined
}

const state = globalStore("focus-visible@1", () => ({
  modality: null as Modality | null,
  changeHandlers: new Set<Handler>(),
  listenerMap: new Map<Window, GlobalListenerData>(),
  hasEventBeforeFocus: false,
  pendingLabelControl: null as HTMLElement | null,
  hasBlurredWindowRecently: false,
  focusRestoredByWindow: false,
  lastPointerPosition: null as { x: number; y: number } | null,
}))

export const listenerMap = state.listenerMap

const FOCUS_VISIBLE_INPUT_KEYS = {
  Tab: true,
  Escape: true,
}

function triggerChangeHandlers(modality: Modality, e: HandlerEvent) {
  for (let handler of state.changeHandlers) {
    handler(modality, e)
  }
}

function handleKeyboardEvent(e: KeyboardEvent) {
  state.pendingLabelControl = null
  state.hasEventBeforeFocus = true
  if (isValidKey(e)) {
    state.modality = "keyboard"
    triggerChangeHandlers("keyboard", e)
  }
}

function handlePointerEvent(e: PointerEvent | MouseEvent) {
  // WebKit fires trusted moves at the same point when content scrolls under the cursor
  const isMove = e.type === "pointermove" || e.type === "mousemove"
  if (isMove && e.isTrusted && state.lastPointerPosition?.x === e.clientX && state.lastPointerPosition?.y === e.clientY)
    return

  state.lastPointerPosition = { x: e.clientX, y: e.clientY }
  state.modality = "pointer"
  if (e.type === "mousedown" || e.type === "pointerdown") {
    state.pendingLabelControl = null
    state.hasEventBeforeFocus = true
    triggerChangeHandlers("pointer", e)
  }
}

function handleClickEvent(e: MouseEvent) {
  if (isVirtualClick(e)) {
    state.pendingLabelControl = null
    state.hasEventBeforeFocus = true
    state.modality = "virtual"
    return
  }

  state.pendingLabelControl = null

  // pointerdown may focus an ancestor before the label focuses its control; don't treat that as virtual
  const target = getEventTarget<Element>(e)
  const label = target?.closest<HTMLLabelElement>("label")
  const control = label?.control
  if (!label || !control || control.matches(":disabled")) return

  // Interactive content in a label doesn't activate the label's control, unless it is the control
  const interactive = target?.closest(interactiveContentSelector)
  if (interactive && label.contains(interactive) && interactive !== control) return

  if (control !== getActiveElement(label.ownerDocument)) state.pendingLabelControl = control
}

function handleFocusEvent(e: FocusEvent) {
  const target = getEventTarget(e)
  const isLabelActivationFocus = target === state.pendingLabelControl

  // Safari fires this pair twice on tab return; re-arm so the second focus is not virtual.
  if (isWindow(target)) {
    state.hasBlurredWindowRecently = true
    return
  }

  // Firefox iframe extras (window, then document) and untrusted synthetic focus.
  if (isDocument(target) || !e.isTrusted) {
    return
  }

  // Focus without a prior keyboard/pointer event is virtual (e.g. iOS form next/previous buttons)
  if (!state.hasEventBeforeFocus && !isLabelActivationFocus && !state.hasBlurredWindowRecently) {
    state.modality = "virtual"
    triggerChangeHandlers("virtual", e)
  }

  state.focusRestoredByWindow = state.hasBlurredWindowRecently && !state.hasEventBeforeFocus
  state.hasEventBeforeFocus = false
  state.pendingLabelControl = null
  state.hasBlurredWindowRecently = false
}

function handleWindowBlur() {
  // Reset on window blur (e.g. tabbing out), since no focus event follows
  state.hasEventBeforeFocus = false
  state.pendingLabelControl = null
  state.hasBlurredWindowRecently = true
}

function readPrototypeFocus(proto: HTMLElement): HTMLElement["focus"] | undefined {
  try {
    return proto.focus
  } catch {
    return undefined
  }
}

/**
 * Patch `HTMLElement.prototype.focus` to mark focus as programmatic. If `focus` is an accessor that
 * throws off the prototype (e.g. Storybook's), resolve it per element instead. Never throws.
 */
function patchFocusMethod(win: Window & typeof globalThis): GlobalListenerData {
  const proto = win.HTMLElement.prototype
  try {
    const nativeFocus = readPrototypeFocus(proto)
    const descriptor = nativeFocus ? undefined : Object.getOwnPropertyDescriptor(proto, "focus")
    const getFocus = descriptor?.get
    if (!nativeFocus && !getFocus) return { focus: undefined }

    function patchedFocus(this: HTMLElement) {
      // Keep the current modality on programmatic focus. Replace with `focusVisible` option once supported
      state.hasEventBeforeFocus = true
      const focus: HTMLElement["focus"] = nativeFocus ?? getFocus!.call(this)
      focus.apply(this, arguments as unknown as [options?: FocusOptions | undefined])
    }

    // Stay writable when replacing an accessor
    Object.defineProperty(win.HTMLElement.prototype, "focus", {
      configurable: true,
      writable: true,
      value: patchedFocus,
    })

    return { focus: nativeFocus, descriptor }
  } catch {
    return { focus: undefined }
  }
}

function setupGlobalFocusEvents(root?: RootNode) {
  if (typeof window === "undefined" || state.listenerMap.get(getWindow(root))) {
    return
  }

  const win = getWindow(root)
  const doc = getDocument(root)

  const focusData = patchFocusMethod(win)
  const pointerEvents =
    typeof win.PointerEvent !== "undefined"
      ? (["pointerdown", "pointermove", "pointerup"] as const)
      : (["mousedown", "mousemove", "mouseup"] as const)

  const cleanups = [
    addDomEvent(doc, "keydown", handleKeyboardEvent, true),
    addDomEvent(doc, "keyup", handleKeyboardEvent, true),
    addDomEvent(doc, "click", handleClickEvent, true),
    addDomEvent(win, "focus", handleFocusEvent, true),
    addDomEvent(win, "blur", handleWindowBlur, false),
    ...pointerEvents.map((type) => addDomEvent(doc, type, handlePointerEvent, true)),
    addDomEvent(win, "beforeunload", () => tearDownWindowFocusTracking(root), { once: true }),
  ]

  // stored with the entry, so whichever copy tears down removes the listeners that were added
  state.listenerMap.set(win, { ...focusData, cleanup: () => cleanups.forEach((fn) => fn()) })
}

const tearDownWindowFocusTracking = (root?: RootNode) => {
  const win = getWindow(root)
  const listenerData = state.listenerMap.get(win)
  if (!listenerData) return

  if (listenerData.focus || listenerData.descriptor) {
    try {
      Object.defineProperty(
        win.HTMLElement.prototype,
        "focus",
        listenerData.descriptor ?? { configurable: true, writable: true, value: listenerData.focus },
      )
    } catch {}
  }

  listenerData.cleanup?.()
  state.listenerMap.delete(win)
}

export function getInteractionModality(): Modality | null {
  return state.modality
}

export function setInteractionModality(modality: Modality) {
  state.modality = modality
  triggerChangeHandlers(modality, null)
}

export interface InteractionModalityChangeDetails {
  /** The modality of the interaction that caused the focus to be visible. */
  modality: Modality | null
}

export interface InteractionModalityProps {
  /** The root element to track focus visibility for. */
  root?: RootNode | undefined
  /** Callback to be called when the interaction modality changes. */
  onChange: (details: InteractionModalityChangeDetails) => void
}

export function trackInteractionModality(props: InteractionModalityProps): VoidFunction {
  const { onChange, root } = props

  setupGlobalFocusEvents(root)

  onChange({ modality: state.modality })

  const handler = () => onChange({ modality: state.modality })

  state.changeHandlers.add(handler)
  return () => {
    state.changeHandlers.delete(handler)
  }
}

/** Whether the latest focus was the browser restoring it as the window regained focus */
export function isFocusRestoredByWindow(): boolean {
  return state.focusRestoredByWindow
}

export function isFocusVisible(): boolean {
  // Only keyboard and virtual (e.g. screen reader) modalities show focus
  return state.modality === "keyboard" || state.modality === "virtual"
}

export interface FocusVisibleChangeDetails {
  /** Whether keyboard focus is visible globally. */
  isFocusVisible: boolean
  /** The modality of the interaction that caused the focus to be visible. */
  modality: Modality | null
}

export interface FocusVisibleProps {
  /** The root element to track focus visibility for. */
  root?: RootNode | undefined
  /** Whether the element is a text input. */
  isTextInput?: boolean | undefined
  /** Whether the element will be auto focused. */
  autoFocus?: boolean | undefined
  /** Callback to be called when the focus visibility changes. */
  onChange?: ((details: FocusVisibleChangeDetails) => void) | undefined
}

export function trackFocusVisible(props: FocusVisibleProps = {}): VoidFunction {
  const { isTextInput, autoFocus, onChange, root } = props

  setupGlobalFocusEvents(root)

  onChange?.({ isFocusVisible: autoFocus || isFocusVisible(), modality: state.modality })

  const handler = (modality: Modality, e: HandlerEvent) => {
    if (!isKeyboardFocusEvent(!!isTextInput, modality, e)) return
    onChange?.({ isFocusVisible: isFocusVisible(), modality })
  }

  state.changeHandlers.add(handler)

  return () => {
    state.changeHandlers.delete(handler)
  }
}
