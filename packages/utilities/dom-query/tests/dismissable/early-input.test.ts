// @vitest-environment jsdom

import { noop } from "@zag-js/utils/functions"
import { afterEach, expect, test, vi } from "vitest"
import { trackDismissableElement, trackPersistentLayer } from "../../src/dismissable/dismissable-layer"
import { layerStack } from "../../src/dismissable/layer-stack"

function frame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

// `whenNode` resolves a deferred node in a microtask
async function nodeResolved() {
  await Promise.resolve()
  await Promise.resolve()
}

async function settle() {
  await frame()
  await frame()
  await frame()
}

async function setup() {
  const node = document.createElement("div")
  const inside = document.createElement("button")
  node.append(inside)
  const outside = document.createElement("button")
  document.body.append(node, outside)
  const onDismiss = vi.fn()
  const cleanup = trackDismissableElement(node, { defer: true, onDismiss, onLayerChange: noop })
  await nodeResolved()
  return { inside, outside, onDismiss, cleanup }
}

function press(target: Element) {
  target.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, composed: true }))
}

function pressKey(key: string) {
  document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }))
}

afterEach(async () => {
  while (layerStack.count() > 0) {
    const first = layerStack.layers[0]
    if (first) layerStack.remove(first.node)
  }
  document.body.innerHTML = ""
  // A removed layer suppresses focus-outside for a tick
  await settle()
})

test("dismisses for a press outside made before the first frame", async () => {
  const { outside, onDismiss, cleanup } = await setup()

  press(outside)

  await settle()
  expect(onDismiss).toHaveBeenCalledTimes(1)
  cleanup()
})

test("keeps the layer open for the press that opened it", async () => {
  const node = document.createElement("div")
  const trigger = document.createElement("button")
  document.body.append(node, trigger)
  const openingPress = new MouseEvent("pointerdown", { bubbles: true, composed: true })
  // Browsers stamp events from the page's clock; jsdom uses `Date.now()`
  Object.defineProperty(openingPress, "timeStamp", { value: performance.now() })
  const onDismiss = vi.fn()
  const cleanup = trackDismissableElement(node, { defer: true, onDismiss, onLayerChange: noop })
  await nodeResolved()

  trigger.dispatchEvent(openingPress)

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  cleanup()
})

test("dismisses for focus moved outside with Tab before the first frame", async () => {
  const { outside, onDismiss, cleanup } = await setup()

  pressKey("Tab")
  outside.focus()

  await settle()
  expect(onDismiss).toHaveBeenCalledTimes(1)
  cleanup()
})

test("keeps the layer open for focus moved by code while opening", async () => {
  const { outside, onDismiss, cleanup } = await setup()

  outside.focus()

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  cleanup()
})

test("keeps the layer open for focus moved by code after a key other than Tab", async () => {
  const { outside, onDismiss, cleanup } = await setup()

  pressKey("Shift")
  outside.focus()

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  cleanup()
})

function preventTab(event: KeyboardEvent) {
  if (event.key === "Tab") event.preventDefault()
}

test("keeps the layer open for focus moved by code after a prevented Tab", async () => {
  const { outside, onDismiss, cleanup } = await setup()
  document.addEventListener("keydown", preventTab)

  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }))
  outside.focus()

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  document.removeEventListener("keydown", preventTab)
  cleanup()
})

test("keeps the layer open for focus moved by code after Tab was released", async () => {
  const { outside, onDismiss, cleanup } = await setup()

  pressKey("Tab")
  document.dispatchEvent(new KeyboardEvent("keyup", { key: "Tab", bubbles: true }))
  outside.focus()

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  cleanup()
})

test("keeps the layer open when focus moved with Tab comes back inside", async () => {
  const { inside, outside, onDismiss, cleanup } = await setup()

  pressKey("Tab")
  outside.focus()
  pressKey("Tab")
  inside.focus()

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  cleanup()
})

test("dismisses for focus moved outside by code once opened", async () => {
  const { outside, onDismiss, cleanup } = await setup()
  await settle()

  outside.focus()

  await settle()
  expect(onDismiss).toHaveBeenCalledTimes(1)
  cleanup()
})

test("stops listening when dismissing cleans up right away", async () => {
  const node = document.createElement("div")
  const outside = document.createElement("button")
  const other = document.createElement("button")
  document.body.append(node, outside, other)
  let cleanup: VoidFunction | undefined
  const onDismiss = vi.fn(() => cleanup?.())
  cleanup = trackDismissableElement(node, { defer: true, onDismiss, onLayerChange: noop })
  await nodeResolved()

  pressKey("Tab")
  outside.focus()
  await settle()
  expect(onDismiss).toHaveBeenCalledTimes(1)

  other.focus()
  await settle()
  expect(onDismiss).toHaveBeenCalledTimes(1)
})

async function setupInShadowRoot() {
  const host = document.createElement("div")
  document.body.append(host)
  const shadowRoot = host.attachShadow({ mode: "open" })
  const node = document.createElement("div")
  const inside = document.createElement("button")
  node.append(inside)
  const outside = document.createElement("button")
  shadowRoot.append(node, outside)
  const onDismiss = vi.fn()
  const cleanup = trackDismissableElement(node, {
    defer: true,
    onDismiss,
    onLayerChange: noop,
    getRootNode: () => shadowRoot,
  })
  await nodeResolved()
  return { inside, outside, onDismiss, cleanup }
}

test("in a shadow root, dismisses for a press outside made before the first frame", async () => {
  const { outside, onDismiss, cleanup } = await setupInShadowRoot()

  press(outside)

  await settle()
  expect(onDismiss).toHaveBeenCalledTimes(1)
  cleanup()
})

test("in a shadow root, keeps the layer open for a press inside", async () => {
  const { inside, onDismiss, cleanup } = await setupInShadowRoot()

  press(inside)

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  cleanup()
})

test("in a shadow root, keeps the layer open for a press in a persistent layer", async () => {
  const { outside, onDismiss, cleanup } = await setupInShadowRoot()
  const stopBranch = trackPersistentLayer(outside)

  press(outside)

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  stopBranch?.()
  cleanup()
})

test("in a shadow root, dismisses for focus moved to the light DOM with Tab", async () => {
  const { inside, onDismiss, cleanup } = await setupInShadowRoot()
  const outsideHost = document.createElement("button")
  document.body.append(outsideHost)
  inside.focus()

  pressKey("Tab")
  outsideHost.focus()

  await settle()
  expect(onDismiss).toHaveBeenCalledTimes(1)
  cleanup()
})

function touchPointerdown(target: Element) {
  const event = new MouseEvent("pointerdown", { bubbles: true, composed: true })
  Object.defineProperty(event, "pointerType", { value: "touch" })
  target.dispatchEvent(event)
}

function pointercancel(target: Element) {
  target.dispatchEvent(new MouseEvent("pointercancel", { bubbles: true, composed: true }))
}

function click(target: Element) {
  target.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }))
}

test("dismisses for a tap outside, reporting its click", async () => {
  const { outside, onDismiss, cleanup } = await setup()

  touchPointerdown(outside)
  click(outside)

  await settle()
  expect(onDismiss).toHaveBeenCalledTimes(1)
  expect(onDismiss.mock.calls[0][0].event.type).toBe("click")
  cleanup()
})

test("keeps the layer open for a touch outside that became a scroll", async () => {
  const { outside, onDismiss, cleanup } = await setup()

  touchPointerdown(outside)

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  cleanup()
})

test("keeps the layer open for a click inside after a touch outside was canceled", async () => {
  const { inside, outside, onDismiss, cleanup } = await setup()

  touchPointerdown(outside)
  pointercancel(outside)
  click(inside)

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  cleanup()
})

test("keeps the layer open for a press inside after a touch outside got no click", async () => {
  const { inside, outside, onDismiss, cleanup } = await setup()

  touchPointerdown(outside)
  press(inside)
  click(inside)

  await settle()
  expect(onDismiss).not.toHaveBeenCalled()
  cleanup()
})

test("dismisses for focus moved into a frame with Tab before the first frame", async () => {
  const iframe = document.createElement("iframe")
  document.body.append(iframe)
  const frameButton = iframe.contentDocument!.createElement("button")
  iframe.contentDocument!.body.append(frameButton)
  const { onDismiss, cleanup } = await setup()

  pressKey("Tab")
  frameButton.focus()

  await settle()
  expect(onDismiss).toHaveBeenCalledTimes(1)
  cleanup()
})
