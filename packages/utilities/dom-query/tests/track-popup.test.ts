// @vitest-environment jsdom

import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { isDismissedFromInside, trackPersistentLayer } from "../src/dismissable"
import { setInteractionModality } from "../src/focus-visible"
import { trackPopup, type TrackPopupOptions } from "../src/popup"

let trigger: HTMLButtonElement
let content: HTMLDivElement
let inside: HTMLButtonElement

function track(options: Partial<TrackPopupOptions> = {}) {
  return trackPopup(() => content, {
    type: "popover",
    modal: false,
    getTriggerEls: () => [trigger],
    onLayerChange: () => {},
    onDismiss: () => {},
    ...options,
  })
}

const flushFrames = (count = 3) => {
  for (let i = 0; i < count; i++) vi.advanceTimersToNextFrame()
}

// jsdom has no layout, so give it the box that tabbable detection looks for
function addVisibleButton() {
  const button = document.createElement("button")
  button.getClientRects = () => [new DOMRect(0, 0, 10, 10)] as unknown as DOMRectList
  Object.defineProperty(button, "offsetWidth", { value: 10 })
  Object.defineProperty(button, "offsetHeight", { value: 10 })
  trigger.after(button)
  return button
}

// layer registration waits a microtask, then a frame
const settle = async (count = 3) => {
  for (let i = 0; i < count; i++) {
    await Promise.resolve()
    vi.advanceTimersToNextFrame()
  }
}

function pressTab(shiftKey = false) {
  const event = new KeyboardEvent("keydown", { key: "Tab", shiftKey, bubbles: true, cancelable: true })
  document.activeElement?.dispatchEvent(event)
  return event.defaultPrevented
}

beforeEach(() => {
  vi.useFakeTimers()
  trigger = document.createElement("button")
  content = document.createElement("div")
  content.tabIndex = -1
  inside = document.createElement("button")
  // jsdom has no layout, so tabbable detection finds nothing; opt in instead
  inside.setAttribute("data-autofocus", "")
  content.append(inside)
  document.body.append(trigger, content)
  trigger.focus()
})

afterEach(() => {
  document.body.innerHTML = ""
  vi.useRealTimers()
})

test("focuses the autofocus control on open and returns focus to the trigger on exit", () => {
  const stop = track()
  flushFrames()
  expect(document.activeElement).toBe(inside)

  stop("exit")
  flushFrames()
  expect(document.activeElement).toBe(trigger)
})

test("a restart keeps focus inside", () => {
  const stop = track()
  flushFrames()
  stop("restart")
  const restarted = track()
  flushFrames()
  expect(document.activeElement).toBe(inside)
  restarted("exit")
})

test("routes Tab through portalled Popover content and detaches on exit", async () => {
  const triggerContainer = document.createElement("div")
  const next = document.createElement("button")
  triggerContainer.append(trigger, next)
  document.body.prepend(triggerContainer)
  for (const button of [trigger, inside, next]) {
    vi.spyOn(button, "getClientRects").mockReturnValue([button.getBoundingClientRect()] as unknown as DOMRectList)
  }

  const stop = track({ getOpeningElement: () => trigger, initialFocusEl: false })
  trigger.focus()
  await settle()

  expect(pressTab()).toBe(true)
  expect(document.activeElement).toBe(inside)
  expect(pressTab(true)).toBe(true)
  expect(document.activeElement).toBe(trigger)
  pressTab()
  expect(pressTab()).toBe(true)
  expect(document.activeElement).toBe(next)

  stop("exit")
  trigger.focus()
  expect(pressTab()).toBe(false)
})

async function expectTabLeftToBrowser(type: TrackPopupOptions["type"], inline: boolean) {
  const triggerContainer = document.createElement("div")
  triggerContainer.append(trigger)
  if (inline) triggerContainer.append(content)
  document.body.prepend(triggerContainer)
  vi.spyOn(inside, "getClientRects").mockReturnValue([inside.getBoundingClientRect()] as unknown as DOMRectList)

  const stop = track({ type, getOpeningElement: () => trigger, initialFocusEl: false })
  trigger.focus()
  await settle()
  expect(pressTab()).toBe(false)
  stop("exit")
}

test("leaves Tab to the browser for an inline popover", async () => {
  await expectTabLeftToBrowser("popover", true)
})

test("leaves Tab to the browser for a portalled dialog", async () => {
  await expectTabLeftToBrowser("dialog", false)
})

async function tabOutOfTheDocument(closes: boolean) {
  const onDismiss = vi.fn()
  const dismissable = vi.fn(() => closes)
  const stop = track({ dismissable, onDismiss })
  await settle()
  expect(document.activeElement).toBe(inside)

  expect(pressTab()).toBe(false)
  inside.blur()
  await settle()

  expect(dismissable).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ reason: "focus-outside" }))
  return { onDismiss, stop }
}

test("Tab out of the document dismisses when dismissable allows it", async () => {
  const { onDismiss, stop } = await tabOutOfTheDocument(true)
  expect(onDismiss).toHaveBeenCalledTimes(1)
  stop("exit")
  await settle()
  expect(document.activeElement).toBe(document.body)
})

test("Tab out of the document stays open when dismissable refuses", async () => {
  const { onDismiss, stop } = await tabOutOfTheDocument(false)
  expect(onDismiss).not.toHaveBeenCalled()
  stop("exit")
  await settle()
  expect(document.activeElement).toBe(trigger)
})

test("a missing final focus target falls back to the opener", () => {
  const opener = document.createElement("button")
  document.body.append(opener)
  const stop = track({ getOpeningElement: () => opener, finalFocusEl: () => null })
  flushFrames()
  expect(document.activeElement).toBe(inside)

  stop("exit")
  flushFrames()
  expect(document.activeElement).toBe(opener)
})

test("a trigger hidden while open passes focus to its neighbour", () => {
  const neighbour = addVisibleButton()
  const stop = track()
  flushFrames()

  trigger.hidden = true
  // jsdom focuses hidden elements, which browsers refuse
  trigger.focus = () => {}
  stop("exit")
  flushFrames()
  expect(document.activeElement).toBe(neighbour)
})

test("a trigger that never takes focus doesn't pass it to its neighbour", () => {
  const neighbour = addVisibleButton()
  const area = document.createElement("div")
  document.body.prepend(area)
  trigger.blur()
  const stop = track({ getTriggerEls: () => [area] })
  flushFrames()

  stop("exit")
  flushFrames()
  expect(document.activeElement).not.toBe(neighbour)
})

test("finalFocusEl false skips focus restoration", () => {
  const stop = track({ finalFocusEl: false })
  flushFrames()
  expect(document.activeElement).toBe(inside)

  stop("exit")
  flushFrames()
  expect(document.activeElement).toBe(inside)
})

test("leaves focus the user moved elsewhere", () => {
  const other = document.createElement("input")
  document.body.append(other)
  const stop = track()
  flushFrames()

  other.focus()
  stop("exit")
  flushFrames()
  expect(document.activeElement).toBe(other)
})

test("opening another popup cancels a pending return focus", () => {
  const stop = track()
  flushFrames()
  const onTriggerFocus = vi.fn()
  trigger.addEventListener("focus", onTriggerFocus)
  stop("exit")

  const next = document.createElement("div")
  const nextInside = document.createElement("button")
  nextInside.setAttribute("data-autofocus", "")
  next.append(nextInside)
  document.body.append(next)
  const stopNext = trackPopup(() => next, {
    type: "dialog",
    modal: false,
    onLayerChange: () => {},
    onDismiss: () => {},
  })
  flushFrames()
  expect(onTriggerFocus).not.toHaveBeenCalled()
  expect(document.activeElement).toBe(nextInside)
  stopNext("exit")
})

test("a modal with initial focus turned off focuses its content", () => {
  const stop = track({ modal: true, initialFocusEl: false })
  flushFrames()
  expect(document.activeElement).toBe(content)
  stop("exit")
})

test("when a parent and child close together, focus goes to the parent's trigger", () => {
  const stopParent = track()
  flushFrames()

  const childTrigger = document.createElement("button")
  const child = document.createElement("div")
  const childInside = document.createElement("button")
  childInside.setAttribute("data-autofocus", "")
  child.append(childInside)
  content.append(childTrigger)
  document.body.append(child)
  childTrigger.focus()
  const stopChild = trackPopup(() => child, {
    type: "dialog",
    modal: false,
    finalFocusEl: () => childTrigger,
    onLayerChange: () => {},
    onDismiss: () => {},
  })
  flushFrames()

  stopParent("exit")
  stopChild("exit")
  content.remove()
  child.remove()
  flushFrames()

  expect(document.activeElement).toBe(trigger)
})

test("a non-modal restart, like switching triggers, leaves focus on the new trigger", () => {
  const stop = track()
  flushFrames()
  trigger.focus()

  stop("restart")
  const restarted = track()
  flushFrames()
  expect(document.activeElement).toBe(trigger)
  restarted("exit")
})

test("restarting a parent keeps its child layer and its own id", async () => {
  const { layerStack } = await import("../src/dismissable/layer-stack")
  const child = document.createElement("div")
  document.body.append(child)
  const onChildDismiss = vi.fn()

  const parentOptions = { id: "parent", parentId: null }
  let stopParent = track(parentOptions)
  await settle()
  const stopChild = trackPopup(() => child, {
    type: "popover",
    modal: false,
    id: "child",
    parentId: "parent",
    onLayerChange: () => {},
    onDismiss: onChildDismiss,
  })
  await settle()

  stopParent("restart")
  stopParent = track(parentOptions)
  await settle()

  expect(onChildDismiss).not.toHaveBeenCalled()
  expect(layerStack.layers.map((entry) => entry.id)).toEqual(["parent", "child"])
  stopChild("exit")
  stopParent("exit")
})

test("a popup opened during another's close inherits its return target", () => {
  const stop = track()
  flushFrames()
  stop("exit")

  content.remove()
  const next = document.createElement("div")
  const nextInside = document.createElement("button")
  nextInside.setAttribute("data-autofocus", "")
  next.append(nextInside)
  document.body.append(next)
  const stopNext = trackPopup(() => next, {
    type: "dialog",
    modal: false,
    onLayerChange: () => {},
    onDismiss: () => {},
  })
  flushFrames()

  stopNext("exit")
  next.remove()
  flushFrames()
  expect(document.activeElement).toBe(trigger)
})

test("reads focus from a closed shadow root", () => {
  const host = document.createElement("div")
  document.body.append(host)
  const root = host.attachShadow({ mode: "closed" })
  const shadowTrigger = document.createElement("button")
  const shadowContent = document.createElement("div")
  const shadowInside = document.createElement("button")
  shadowInside.setAttribute("data-autofocus", "")
  shadowContent.append(shadowInside)
  root.append(shadowTrigger, shadowContent)
  shadowTrigger.focus()

  const stop = trackPopup(() => shadowContent, {
    type: "popover",
    modal: false,
    getRootNode: () => root,
    finalFocusEl: () => shadowTrigger,
    onLayerChange: () => {},
    onDismiss: () => {},
  })
  flushFrames()
  expect(root.activeElement).toBe(shadowInside)

  stop("exit")
  flushFrames()
  expect(root.activeElement).toBe(shadowTrigger)
})

test("reads dismissal settings when the event happens", async () => {
  let dismissable = false
  const onDismiss = vi.fn()
  const stop = trackPopup(
    () => content,
    () => ({ type: "dialog", modal: false, dismissable, onLayerChange: () => {}, onDismiss }),
  )
  await settle()

  const escape = () =>
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))
  escape()
  expect(onDismiss).not.toHaveBeenCalled()

  dismissable = true
  escape()
  expect(onDismiss).toHaveBeenCalledTimes(1)
  stop("exit")
})

test("a modal keeps a portalled child it owns usable", async () => {
  const isHidden = (node: Element) => !!node.closest("[inert], [aria-hidden='true']")
  const stopModal = track({ id: "modal", parentId: null, modal: true })
  await settle()

  const child = document.createElement("div")
  document.body.append(child)
  const stopChild = trackPopup(() => child, {
    type: "listbox",
    modal: false,
    id: "child",
    parentId: "modal",
    onLayerChange: () => {},
    onDismiss: () => {},
  })
  await settle()

  expect(isHidden(child)).toBe(false)
  expect(isHidden(trigger)).toBe(true)
  stopChild("exit")
  stopModal("exit")
})

test("doesn't pull focus back into a closed shadow root after it moved to the page", () => {
  const host = document.createElement("div")
  const pageInput = document.createElement("input")
  document.body.append(host, pageInput)
  const root = host.attachShadow({ mode: "closed" })
  const shadowTrigger = document.createElement("button")
  const shadowContent = document.createElement("div")
  const shadowInside = document.createElement("button")
  shadowInside.setAttribute("data-autofocus", "")
  shadowContent.append(shadowInside)
  root.append(shadowTrigger, shadowContent)
  shadowTrigger.focus()

  const stop = trackPopup(() => shadowContent, {
    type: "popover",
    modal: false,
    getRootNode: () => root,
    finalFocusEl: () => shadowTrigger,
    onLayerChange: () => {},
    onDismiss: () => {},
  })
  flushFrames()

  pageInput.focus()
  stop("exit")
  flushFrames()
  expect(document.activeElement).toBe(pageInput)
})

test("focus can move into a portalled child of a modal without being pulled back", async () => {
  const stopModal = track({ id: "modal", parentId: null, modal: true })
  await settle()

  const child = document.createElement("div")
  const childInput = document.createElement("input")
  child.append(childInput)
  document.body.append(child)
  const stopChild = trackPopup(() => child, {
    type: "listbox",
    modal: false,
    id: "child",
    parentId: "modal",
    initialFocusEl: false,
    onLayerChange: () => {},
    onDismiss: () => {},
  })
  await settle()

  childInput.focus()
  await settle()
  expect(document.activeElement).toBe(childInput)
  stopChild("exit")
  stopModal("exit")
})

test("a modal leaves a persistent layer usable and lets focus reach it", async () => {
  const toasts = document.createElement("section")
  const action = document.createElement("button")
  toasts.append(action)
  document.body.append(toasts)
  const stopPersistent = trackPersistentLayer(toasts)

  const stopModal = track({ modal: true })
  await settle()
  expect(toasts.closest("[inert], [aria-hidden='true']")).toBeNull()
  expect(trigger.closest("[inert], [aria-hidden='true']")).not.toBeNull()

  action.focus()
  await settle()
  expect(document.activeElement).toBe(action)
  stopModal("exit")
  stopPersistent()
})

test("a persistent layer registered after a modal opened is released from inert", async () => {
  const toasts = document.createElement("section")
  document.body.append(toasts)
  const stopModal = track({ modal: true })
  await settle()
  expect(toasts.closest("[inert], [aria-hidden='true']")).not.toBeNull()

  const stopPersistent = trackPersistentLayer(toasts)
  await settle()
  expect(toasts.closest("[inert], [aria-hidden='true']")).toBeNull()

  stopPersistent()
  await settle()
  expect(toasts.closest("[inert], [aria-hidden='true']")).not.toBeNull()
  stopModal("exit")
})

const pressEscape = () =>
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))

function pressOutside(target: Element) {
  for (const type of ["pointerdown", "pointerup"]) {
    const event = new MouseEvent(type, { bubbles: true, composed: true, clientX: 1, clientY: 1 })
    Object.defineProperty(event, "pointerType", { value: "mouse" })
    target.dispatchEvent(event)
  }
}

test("a dismissable function gets the reason and can keep it open", async () => {
  const onDismiss = vi.fn()
  const reasons: string[] = []
  const stop = track({
    onDismiss,
    dismissable(details) {
      reasons.push(details.reason)
      return false
    },
  })
  await settle()

  pressEscape()
  pressOutside(trigger.ownerDocument.body)
  await settle()
  expect(reasons).toEqual(["escape-key", "interact-outside"])
  expect(onDismiss).not.toHaveBeenCalled()
  stop("exit")
})

test("isDismissedFromInside lets Escape through and refuses outside presses", async () => {
  const onDismiss = vi.fn()
  const page = document.createElement("main")
  document.body.append(page)
  const stop = track({ dismissable: isDismissedFromInside, onDismiss })
  await settle()

  pressOutside(page)
  await settle()
  expect(onDismiss).not.toHaveBeenCalled()

  pressEscape()
  expect(onDismiss).toHaveBeenCalledWith(expect.objectContaining({ reason: "escape-key" }))
  stop("exit")
})

function trackChild(dismissable: TrackPopupOptions["dismissable"], onDismiss: TrackPopupOptions["onDismiss"]) {
  const child = document.createElement("div")
  document.body.append(child)
  return trackPopup(() => child, {
    type: "dialog",
    modal: false,
    id: "child",
    parentId: "parent",
    dismissable,
    onLayerChange: () => {},
    onDismiss,
  })
}

test("a child refuses closing with its parent through a dismissable function", async () => {
  const stopParent = track({ id: "parent", parentId: null })
  await settle()
  const onChildDismiss = vi.fn()
  const reasons: string[] = []
  const stopChild = trackChild((details) => {
    reasons.push(details.reason)
    return false
  }, onChildDismiss)
  await settle()

  stopParent("exit")
  await settle()
  // the parent then returns focus to its trigger, which leaves the child too
  expect(reasons[0]).toBe("parent-close")
  expect(onChildDismiss).not.toHaveBeenCalled()
  stopChild("exit")
})

test("dismissable false still closes with its parent", async () => {
  const stopParent = track({ id: "parent", parentId: null })
  await settle()
  const onChildDismiss = vi.fn()
  const stopChild = trackChild(false, onChildDismiss)
  await settle()

  stopParent("exit")
  await settle()
  expect(onChildDismiss).toHaveBeenCalledWith(expect.objectContaining({ reason: "parent-close" }))
  stopChild("exit")
})

test("leaves the focus ring to the browser when nothing tracks the modality", () => {
  const focus = vi.spyOn(trigger, "focus")
  const stop = track()
  flushFrames()
  stop("exit")
  flushFrames()

  expect(document.activeElement).toBe(trigger)
  expect(focus).toHaveBeenLastCalledWith({ preventScroll: true })
})

test.each([
  ["keyboard", true],
  ["pointer", false],
] as const)("returns focus after a %s close with focusVisible %s", (modality, focusVisible) => {
  setInteractionModality(modality)
  const focus = vi.spyOn(trigger, "focus")
  const stop = track()
  flushFrames()
  stop("exit")
  flushFrames()

  expect(focus).toHaveBeenLastCalledWith({ preventScroll: true, focusVisible })
})
