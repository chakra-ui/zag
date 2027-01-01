import type { InteractionType, Modifier, Point } from "../types"

// Built-in input: the event sequences a browser fires for real input. Used when no input adapter is configured.
// Default actions the browser would run (focus on mousedown, click on Enter) are run here unless prevented.

type PointerType = Exclude<InteractionType, "keyboard">

const LETTER = /^[a-z]$/i
const DIGIT = /^[0-9]$/
const MAC = /^Mac/i
const COMBO = /^((?:(?:Alt|ControlOrMeta|Control|Meta|Shift)\+)+)(.+)$/
const NON_TEXT_INPUT = /^(checkbox|radio|button|submit|reset|file|range|color)$/
const TOGGLE_INPUT = /^(checkbox|radio|button|submit|reset)$/

const FOCUSABLE =
  "a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]:not([contenteditable=false])"

function center(el: Element) {
  const rect = el.getBoundingClientRect()
  return { clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 }
}

/** Client coordinates of a point given in px from the element's top-left corner, or its center */
function at(el: Element, position?: Point) {
  if (!position) return center(el)
  const rect = el.getBoundingClientRect()
  return { clientX: rect.left + position.x, clientY: rect.top + position.y }
}

function win(el: Element) {
  return el.ownerDocument.defaultView ?? window
}

interface PointerInit extends MouseEventInit {
  pointerType: PointerType
}

function pointer(el: Element, type: string, { pointerType, ...init }: PointerInit) {
  const view = win(el)
  const Ctor = (view as any).PointerEvent ?? view.MouseEvent
  const bubbles = type !== "pointerenter" && type !== "pointerleave"
  const event = new Ctor(type, {
    bubbles,
    cancelable: bubbles,
    composed: true,
    pointerId: 1,
    pointerType,
    isPrimary: true,
    button: 0,
    ...center(el),
    ...init,
  })
  // jsdom without PointerEvent: give the MouseEvent the pointer fields handlers read
  if (event.pointerType !== pointerType) {
    Object.defineProperty(event, "pointerType", { value: pointerType })
    Object.defineProperty(event, "pointerId", { value: 1 })
    Object.defineProperty(event, "isPrimary", { value: true })
  }
  return el.dispatchEvent(event)
}

function mouse(el: Element, type: string, init: MouseEventInit = {}) {
  const view = win(el)
  const bubbles = type !== "mouseenter" && type !== "mouseleave"
  return el.dispatchEvent(
    new view.MouseEvent(type, { bubbles, cancelable: bubbles, composed: true, button: 0, ...center(el), ...init }),
  )
}

// jsdom has no `Touch`, so the lists are plain arrays on a UI event
function touch(el: Element, type: "touchstart" | "touchmove" | "touchend", point: PointerPosition["point"]) {
  const event = new (win(el).UIEvent)(type, { bubbles: true, cancelable: true, composed: true })
  const changed = [{ identifier: 0, target: el, pageX: point.clientX, pageY: point.clientY, ...point }]
  const touches = type === "touchend" ? [] : changed
  Object.defineProperties(event, {
    touches: { value: touches },
    targetTouches: { value: touches },
    changedTouches: { value: changed },
  })
  return el.dispatchEvent(event)
}

function activeElement(doc: Document) {
  let active = doc.activeElement
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement
  return active
}

function isDisabled(el: Element) {
  return el.matches(":disabled")
}

function focusFrom(el: Element) {
  const focusable = el.closest(FOCUSABLE) as HTMLElement | null
  if (focusable && !isDisabled(focusable)) {
    focusable.focus()
    return
  }
  // Pressing something that can't take focus moves focus to the body
  const active = activeElement(el.ownerDocument) as HTMLElement | null
  active?.blur?.()
}

// The element the pointer is over, so a click on it doesn't move the pointer again
const hovered = new WeakMap<Document, Element>()

export function hover(el: Element, pointerType: PointerType = "mouse") {
  hovered.set(el.ownerDocument, el)
  pointer(el, "pointerover", { pointerType })
  pointer(el, "pointerenter", { pointerType })
  mouse(el, "mouseover")
  mouse(el, "mouseenter")
  pointer(el, "pointermove", { pointerType })
  mouse(el, "mousemove")
}

/** Moves the pointer off the element */
export function unhover(el: Element, pointerType: PointerType = "mouse") {
  const doc = el.ownerDocument
  if (hovered.get(doc) === el) {
    hovered.delete(doc)
    pointer(el, "pointerout", { pointerType })
    pointer(el, "pointerleave", { pointerType })
    mouse(el, "mouseout")
    mouse(el, "mouseleave")
  }
  pointer(doc.body, "pointermove", { pointerType, clientX: 1, clientY: 1 })
  mouse(doc.body, "mousemove", { clientX: 1, clientY: 1 })
}

export interface ClickInit {
  pointerType?: PointerType | undefined
  /** Press a disabled element anyway: pointer events fire, the click doesn't, as in a browser */
  force?: boolean | undefined
  /** Time between press and release, in ms */
  delay?: number | undefined
  /** Waits for the delay, so fake timers can advance */
  wait?: ((ms: number) => Promise<void>) | undefined
  /** In px from the element's top-left corner. Defaults to the center */
  position?: Point | undefined
  modifiers?: Modifier[] | undefined
}

function modifierKeys(modifiers: Modifier[] = []) {
  const mod = modifiers.includes("ControlOrMeta")
  return {
    altKey: modifiers.includes("Alt"),
    ctrlKey: modifiers.includes("Control") || (mod && !isMac()),
    metaKey: modifiers.includes("Meta") || (mod && isMac()),
    shiftKey: modifiers.includes("Shift"),
  }
}

export async function click(
  el: Element,
  { pointerType = "mouse", delay = 0, wait, position, modifiers, force }: ClickInit = {},
) {
  const point = { ...at(el, position), ...modifierKeys(modifiers) }
  if (isDisabled(el)) {
    if (!force) throw new Error("cannot click a disabled element")
    pointer(el, "pointerdown", { pointerType, buttons: 1, ...point })
    pointer(el, "pointerup", { pointerType, ...point })
    return
  }
  if (hovered.get(el.ownerDocument) !== el) hover(el, pointerType)
  const down = pointer(el, "pointerdown", { pointerType, buttons: 1, ...point })
  if (down && mouse(el, "mousedown", { buttons: 1, detail: 1, ...point })) focusFrom(el)
  // Machines handle the press in a microtask or the next task, so let it land before the release
  if (wait) await wait(delay)
  pointer(el, "pointerup", { pointerType, ...point })
  mouse(el, "mouseup", { detail: 1, ...point })
  if (mouse(el, "click", { detail: 1, ...point })) focusLabelControl(el)
}

// A label's activation focuses its control. Simulated DOMs click the control but leave focus where it was
function focusLabelControl(el: Element) {
  const control = el.closest("label")?.control as HTMLElement | null | undefined
  if (control && !isDisabled(control)) control.focus()
}

export function rightClick(el: Element, { position }: { position?: Point | undefined } = {}) {
  const point = at(el, position)
  hover(el)
  const down = pointer(el, "pointerdown", { pointerType: "mouse", button: 2, buttons: 2, ...point })
  if (down && mouse(el, "mousedown", { button: 2, buttons: 2, ...point })) focusFrom(el)
  mouse(el, "contextmenu", { button: 2, ...point })
  pointer(el, "pointerup", { pointerType: "mouse", button: 2, ...point })
  mouse(el, "mouseup", { button: 2, ...point })
}

export function dispatchPointer(
  el: Element,
  { type, pointerType, position }: { type: string; pointerType: PointerType | "pen"; position?: Point | undefined },
) {
  pointer(el, type, { pointerType: pointerType as PointerType, ...at(el, position) })
}

export function doubleClick(el: Element) {
  if (isDisabled(el)) throw new Error("cannot click a disabled element")
  hover(el)
  for (const detail of [1, 2]) {
    const down = pointer(el, "pointerdown", { pointerType: "mouse", buttons: 1 })
    if (down && mouse(el, "mousedown", { buttons: 1, detail })) focusFrom(el)
    pointer(el, "pointerup", { pointerType: "mouse" })
    mouse(el, "mouseup", { detail })
    mouse(el, "click", { detail })
  }
  mouse(el, "dblclick", { detail: 2 })
}

/** The element the pointer is over, and where */
export interface PointerPosition {
  el: Element
  point: { clientX: number; clientY: number }
}

export interface DragInit {
  from: Point
  to: Point
  steps?: number | undefined
  release?: boolean | undefined
  /** Runs between moves, so listeners attached after the press are in place */
  wait: (ms: number) => Promise<void>
}

/** Press, moves and release, all dispatched on `el` so they bubble to document-level listeners */
export async function drag(el: Element, { from, to, steps = 1, release = true, wait }: DragInit) {
  if (isDisabled(el)) throw new Error("cannot drag a disabled element")
  const start = at(el, from)
  const dx = (to.x - from.x) / steps
  const dy = (to.y - from.y) / steps
  hover(el)
  pressPointer({ el, point: start })
  await wait(16)
  let point = start
  for (let i = 1; i <= steps; i++) {
    point = { clientX: start.clientX + dx * i, clientY: start.clientY + dy * i }
    pointer(el, "pointermove", { pointerType: "mouse", buttons: 1, ...point })
    mouse(el, "mousemove", { buttons: 1, ...point })
    await wait(16)
  }
  if (!release) return { el, point }
  releasePointer({ el, point })
}

/** Press, moves and release with a finger. Touch events keep their first target */
export async function touchDrag(el: Element, { from, to, steps = 1, wait }: Omit<DragInit, "release">) {
  const start = at(el, from)
  const dx = (to.x - from.x) / steps
  const dy = (to.y - from.y) / steps
  pointer(el, "pointerdown", { pointerType: "touch", buttons: 1, ...start })
  touch(el, "touchstart", start)
  await wait(16)
  let point = start
  for (let i = 1; i <= steps; i++) {
    point = { clientX: start.clientX + dx * i, clientY: start.clientY + dy * i }
    pointer(el, "pointermove", { pointerType: "touch", buttons: 1, ...point })
    touch(el, "touchmove", point)
    await wait(16)
  }
  pointer(el, "pointerup", { pointerType: "touch", ...point })
  touch(el, "touchend", point)
}

interface MovePointerInit {
  /** In px from the element's top-left corner. Defaults to the center */
  position?: Point | undefined
  pressed: boolean
}

export function movePointerTo(el: Element, { position, pressed }: MovePointerInit): PointerPosition {
  const point = at(el, position)
  const buttons = pressed ? 1 : 0
  if (!pressed && hovered.get(el.ownerDocument) !== el) hover(el)
  pointer(el, "pointermove", { pointerType: "mouse", buttons, ...point })
  mouse(el, "mousemove", { buttons, ...point })
  return { el, point }
}

export function pressPointer({ el, point }: PointerPosition) {
  const down = pointer(el, "pointerdown", { pointerType: "mouse", buttons: 1, ...point })
  if (down && mouse(el, "mousedown", { buttons: 1, detail: 1, ...point })) focusFrom(el)
}

/** Lifts a held pointer where it was left */
export function releasePointer({ el, point }: PointerPosition) {
  pointer(el, "pointerup", { pointerType: "mouse", ...point })
  mouse(el, "mouseup", { detail: 1, ...point })
}

export interface DragOntoInit {
  /** Found once the pointer is down, since the press may render it */
  destination: () => Element
  steps?: number | undefined
  release?: boolean | undefined
  wait: (ms: number) => Promise<void>
}

/** Press on `el`, then moves and release on the destination, the element under the pointer by then */
export async function dragOnto(el: Element, { destination, steps = 1, release = true, wait }: DragOntoInit) {
  if (isDisabled(el)) throw new Error("cannot drag a disabled element")
  const start = center(el)
  hover(el)
  pressPointer({ el, point: start })
  await wait(16)
  const target = destination()
  const end = center(target)
  pointer(target, "pointerover", { pointerType: "mouse", buttons: 1, ...start })
  pointer(target, "pointerenter", { pointerType: "mouse", buttons: 1, ...start })
  let point = start
  for (let i = 1; i <= steps; i++) {
    point = {
      clientX: start.clientX + ((end.clientX - start.clientX) * i) / steps,
      clientY: start.clientY + ((end.clientY - start.clientY) * i) / steps,
    }
    pointer(target, "pointermove", { pointerType: "mouse", buttons: 1, ...point })
    mouse(target, "mousemove", { buttons: 1, ...point })
    await wait(16)
  }
  if (!release) return { el: target, point }
  releasePointer({ el: target, point })
}

/** Dispatches a wheel event; simulated DOMs don't scroll, so the element's scroll offsets are moved too */
export function wheel(
  el: Element,
  { deltaX = 0, deltaY = 0 }: { deltaX?: number | undefined; deltaY?: number | undefined },
) {
  hover(el)
  const view = win(el)
  const event = new view.WheelEvent("wheel", {
    bubbles: true,
    cancelable: true,
    composed: true,
    deltaX,
    deltaY,
    ...center(el),
  })
  if (!el.dispatchEvent(event)) return
  for (let node: Element | null = el; node; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth) {
      node.scrollBy(deltaX, deltaY)
      return
    }
  }
}

export function pointerOutside(doc: Document) {
  hovered.delete(doc)
  const target = doc.body
  const down = pointer(target, "pointerdown", { pointerType: "mouse", buttons: 1, clientX: 1, clientY: 1 })
  if (down && mouse(target, "mousedown", { buttons: 1, clientX: 1, clientY: 1 })) {
    ;(activeElement(doc) as HTMLElement | null)?.blur?.()
  }
  pointer(target, "pointerup", { pointerType: "mouse", clientX: 1, clientY: 1 })
  mouse(target, "mouseup", { clientX: 1, clientY: 1 })
  mouse(target, "click", { clientX: 1, clientY: 1 })
}

function code(key: string) {
  if (key === " ") return "Space"
  if (LETTER.test(key)) return `Key${key.toUpperCase()}`
  if (DIGIT.test(key)) return `Digit${key}`
  return key
}

function keyEvent(el: Element, type: string, key: string, modifiers: Modifier[] = []) {
  const view = win(el)
  return el.dispatchEvent(
    new view.KeyboardEvent(type, {
      key,
      code: code(key),
      bubbles: true,
      cancelable: true,
      composed: true,
      isComposing: compositions.has(el),
      ...modifierKeys(modifiers),
    }),
  )
}

// Fields with pending IME text, and the text they had before it
const compositions = new WeakMap<Element, string>()

function isMac() {
  if (typeof navigator === "undefined") return false
  return MAC.test((navigator as any).userAgentData?.platform ?? navigator.platform)
}

/** `"Shift+ArrowUp"` → the key and its modifiers. `ControlOrMeta` is `Meta` on macOS, else `Control` */
export function parseKey(combo: string): { key: string; modifiers: Modifier[] } {
  if (combo.length === 1 || !combo.includes("+")) return { key: combo, modifiers: [] }
  const match = COMBO.exec(combo)
  if (!match) return { key: combo, modifiers: [] }
  const mod = isMac() ? "Meta" : "Control"
  const modifiers = match[1].split("+").filter(Boolean)
  return { key: match[2], modifiers: modifiers.map((m) => (m === "ControlOrMeta" ? mod : m)) as Modifier[] }
}

function isTextInput(el: Element): el is HTMLInputElement | HTMLTextAreaElement {
  if (el.tagName === "TEXTAREA") return true
  if (el.tagName !== "INPUT") return false
  return !NON_TEXT_INPUT.test((el as HTMLInputElement).type)
}

function isToggle(el: Element) {
  if (el.tagName === "BUTTON") return true
  return el.tagName === "INPUT" && TOGGLE_INPUT.test((el as HTMLInputElement).type)
}

function beforeInput(el: HTMLInputElement | HTMLTextAreaElement, data: string, inputType: string) {
  const view = win(el)
  const InputEvent = (view as any).InputEvent ?? view.Event
  return el.dispatchEvent(new InputEvent("beforeinput", { bubbles: true, cancelable: true, data, inputType }))
}

interface InsertOptions {
  text: string
  /** The field's value with the text in it */
  next: string
  inputType: string
}

function insertText(el: HTMLInputElement | HTMLTextAreaElement, { text, next, inputType }: InsertOptions) {
  if (!beforeInput(el, text, inputType)) return
  const proto = Object.getPrototypeOf(el)
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set
  if (setter) setter.call(el, next)
  else el.value = next
  const view = win(el)
  const InputEvent = (view as any).InputEvent ?? view.Event
  el.dispatchEvent(new InputEvent("input", { bubbles: true, data: text, inputType }))
}

function isRadio(el: Element): el is HTMLInputElement {
  return el.tagName === "INPUT" && (el as HTMLInputElement).type === "radio"
}

// Arrow keys on a radio check the next enabled radio of the same name, wrapping, as browsers do
function moveRadio(el: HTMLInputElement, step: number) {
  if (!el.name) return
  const scope = el.form ?? el.ownerDocument
  const group = Array.from(scope.querySelectorAll<HTMLInputElement>("input[type=radio]")).filter(
    (radio) => radio.name === el.name && !isDisabled(radio),
  )
  const index = group.indexOf(el)
  const next = group[(index + step + group.length) % group.length]
  if (!next || next === el) return
  next.focus()
  next.click()
}

function tabbables(doc: Document) {
  return Array.from(doc.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => {
    if (isDisabled(el) || el.tabIndex < 0) return false
    return !el.closest("[hidden], [inert]")
  })
}

function moveFocus(doc: Document, backward: boolean) {
  const list = tabbables(doc)
  if (list.length === 0) return
  const index = list.indexOf(activeElement(doc) as HTMLElement)
  const next = backward ? (index <= 0 ? list.length - 1 : index - 1) : index === -1 ? 0 : (index + 1) % list.length
  list[next].focus()
}

export interface KeyInit {
  doc: Document
  /** The element that receives the keys; the focused element when omitted */
  target?: Element | undefined
}

export function press(combo: string, { doc, target }: KeyInit) {
  const { key, modifiers } = parseKey(combo)
  const shortcut = modifiers.some((modifier) => modifier !== "Shift")
  const el = target ?? activeElement(doc) ?? doc.body
  const down = keyEvent(el, "keydown", key, modifiers)
  // While composing, keys belong to the input method
  if (down && !compositions.has(el)) {
    if (key.length === 1 && !shortcut && keyEvent(el, "keypress", key, modifiers) && isTextInput(el)) {
      insertText(el, { text: key, next: el.value + key, inputType: "insertText" })
    }
    if (key === "Enter" && (el.tagName === "BUTTON" || el.tagName === "A")) (el as HTMLElement).click()
    if (key === "Tab") moveFocus(doc, modifiers.includes("Shift"))
    if (isRadio(el) && key.startsWith("Arrow")) moveRadio(el, key === "ArrowDown" || key === "ArrowRight" ? 1 : -1)
  }
  const up = keyEvent(el, "keyup", key, modifiers)
  if (down && up && key === " " && isToggle(el)) (el as HTMLElement).click()
}

function composition(el: Element, type: string, data: string) {
  const view = win(el)
  el.dispatchEvent(new view.CompositionEvent(type, { bubbles: true, cancelable: true, composed: true, data }))
}

function getComposingField(doc: Document) {
  const el = activeElement(doc)
  if (!el || !isTextInput(el)) throw new Error("a composition needs a focused input or textarea")
  return el
}

/** Replaces the pending IME text, which goes at the end of the field like typed text */
export function setComposition(doc: Document, text: string) {
  const el = getComposingField(doc)
  if (!compositions.has(el)) {
    composition(el, "compositionstart", "")
    compositions.set(el, el.value)
  }
  composition(el, "compositionupdate", text)
  beforeInput(el, text, "insertCompositionText")
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")?.set
  const next = compositions.get(el) + text
  if (setter) setter.call(el, next)
  else el.value = next
  const view = win(el)
  el.dispatchEvent(
    new view.InputEvent("input", { bubbles: true, data: text, inputType: "insertCompositionText", isComposing: true }),
  )
}

/** Ends the composition with this text */
export function commitComposition(doc: Document, text: string) {
  setComposition(doc, text)
  const el = getComposingField(doc)
  compositions.delete(el)
  composition(el, "compositionend", text)
}

/** Fires `paste` on the focused element, then inserts the text unless a handler prevented it */
export function paste(doc: Document, text: string) {
  const el = activeElement(doc) ?? doc.body
  const event = new (win(el).Event)("paste", { bubbles: true, cancelable: true, composed: true })
  const getData = (type: string) => (/^text(\/plain)?$/.test(type) ? text : "")
  Object.defineProperty(event, "clipboardData", { value: { getData, types: ["text/plain"], files: [], items: [] } })
  if (!el.dispatchEvent(event) || !isTextInput(el)) return
  // Some types, like `email`, have no selection
  const start = el.selectionStart ?? el.value.length
  const end = el.selectionEnd ?? el.value.length
  insertText(el, { text, next: el.value.slice(0, start) + text + el.value.slice(end), inputType: "insertFromPaste" })
}

export function fill(el: Element, value: string) {
  if (!isTextInput(el)) throw new Error("fill needs an input or textarea")
  el.focus()
  el.select()
  if (!beforeInput(el, value, "insertReplacementText")) return
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")?.set
  if (setter) setter.call(el, value)
  else el.value = value
  const view = win(el)
  const InputEvent = (view as any).InputEvent ?? view.Event
  el.dispatchEvent(new InputEvent("input", { bubbles: true, data: value, inputType: "insertText" }))
}

export function selectOption(el: Element, value: string) {
  const select = el as HTMLSelectElement
  const option = Array.from(select.options ?? []).find((option) => option.value === value)
  if (!option) throw new Error(`no option with the value ${JSON.stringify(value)}`)
  if (select.disabled || option.disabled) throw new Error(`the option ${JSON.stringify(value)} is disabled`)
  select.focus()
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(select), "value")?.set
  if (setter) setter.call(select, value)
  else select.value = value
  const view = win(el)
  select.dispatchEvent(new view.Event("input", { bubbles: true }))
  select.dispatchEvent(new view.Event("change", { bubbles: true }))
}

/** Focuses as a keyboard user does: a Tab press, then focus. Focus-visible styles and focus-only popups need it */
export function keyboardFocus(el: HTMLElement) {
  const from = activeElement(el.ownerDocument) ?? el.ownerDocument.body
  keyEvent(from, "keydown", "Tab")
  keyEvent(from, "keyup", "Tab")
  el.focus()
}

/** Keys in the user-event syntax: named keys in braces, single characters as they are */
export function toKeyboardSyntax(combo: string): string {
  const { key, modifiers } = parseKey(combo)
  if (modifiers.length > 0) {
    const hold = modifiers.map((modifier) => `{${modifier}>}`).join("")
    const release = [...modifiers]
      .reverse()
      .map((modifier) => `{/${modifier}}`)
      .join("")
    return `${hold}${toKeyboardSyntax(key)}${release}`
  }
  if (key === " ") return " "
  if (key === "{" || key === "[") return key + key
  if (key.length === 1) return key
  return `{${key}}`
}
