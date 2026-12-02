// @vitest-environment jsdom

import { noop } from "@zag-js/utils/functions"
import { afterEach, expect, test, vi } from "vitest"
import { trackDismissableElement } from "../../src/dismissable"
import type { Layer } from "../../src/dismissable/layer-stack"
import { layerStack } from "../../src/dismissable/layer-stack"

function el(parent: HTMLElement = document.body) {
  const node = document.createElement("div")
  parent.append(node)
  return node
}

function layer(node: HTMLElement, extra: Partial<Layer> = {}): Layer {
  return { node, type: "dialog", dismiss: noop, ...extra }
}

const order = () => layerStack.layers.map((entry) => entry.id)

afterEach(() => {
  while (layerStack.count()) layerStack.remove(layerStack.layers[0].node)
  document.body.innerHTML = ""
})

test("a child that names its parent registers first and still ends up above it", () => {
  const dialog = el()
  const listbox = el()

  layerStack.add(layer(el(), { id: "unrelated", parentId: null }))
  layerStack.add(layer(listbox, { id: "listbox", parentId: "dialog" }))
  layerStack.add(layer(dialog, { id: "dialog", parentId: null }))

  expect(order()).toEqual(["unrelated", "dialog", "listbox"])
  expect(layerStack.getNestedLayers(dialog).map((entry) => entry.id)).toEqual(["listbox"])
  expect(layerStack.isTopMost(listbox)).toBe(true)
})

test("parentId null keeps a layer top-level even when it opened inside another", () => {
  const parent = el()
  const trigger = el(parent)
  layerStack.add(layer(parent, { id: "parent" }))
  layerStack.add(layer(el(), { id: "child", parentId: null, origins: [trigger] }))

  expect(layerStack.layers[1].parentId).toBeNull()
  expect(layerStack.getNestedLayers(parent)).toEqual([])
})

test("a late parent doesn't adopt a child that chose to be top-level", () => {
  const parent = el()
  const trigger = el(parent)
  layerStack.add(layer(el(), { id: "child", parentId: null, origins: [trigger] }))
  layerStack.add(layer(parent, { id: "parent", origins: [parent] }))

  expect(layerStack.getNestedLayers(parent)).toEqual([])
})

test("a parent that would form a cycle is ignored", () => {
  const a = el()
  layerStack.add(layer(a, { id: "a" }))
  layerStack.add(layer(el(a), { id: "b", parentId: "a" }))
  layerStack.add(layer(el(), { id: "self", parentId: "self" }))

  expect(layerStack.isValidParent("a", "b")).toBe(false)
  expect(layerStack.layers.find((entry) => entry.id === "self")?.parentId).not.toBe("self")
})

test("re-registering keeps an explicit parent", () => {
  const parent = el()
  const child = el()
  layerStack.add(layer(parent, { id: "parent" }))
  layerStack.add(layer(child, { id: "child", parentId: "parent" }))

  layerStack.remove(child, { reattach: true })
  layerStack.add(layer(child))

  expect(layerStack.layers[1]).toMatchObject({ id: "child", parentId: "parent", explicitParent: true })
})

test("the opening element decides the owner, not every trigger", () => {
  const a = el()
  const b = el()
  const triggerInA = el(a)
  const triggerInB = el(b)
  layerStack.add(layer(a, { id: "a" }))
  layerStack.add(layer(b, { id: "b", parentId: null }))

  const stop = trackDismissableElement(el(), {
    id: "popover",
    exclude: [triggerInA, triggerInB],
    getOpeningElement: () => triggerInB,
    onLayerChange: noop,
    onDismiss: noop,
  })

  expect(layerStack.layers.find((entry) => entry.id === "popover")?.parentId).toBe("b")
  stop()
})

test("Escape reaches the topmost layer of the document that received it", () => {
  const iframe = document.createElement("iframe")
  document.body.append(iframe)
  const frameDoc = iframe.contentDocument!
  const framePopup = frameDoc.createElement("div")
  frameDoc.body.append(framePopup)

  const onFrameDismiss = vi.fn()
  const onMainDismiss = vi.fn()
  const stopFrame = trackDismissableElement(framePopup, { onLayerChange: noop, onDismiss: onFrameDismiss })
  const stopMain = trackDismissableElement(el(), { onLayerChange: noop, onDismiss: onMainDismiss })

  frameDoc.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))

  expect(onFrameDismiss).toHaveBeenCalledTimes(1)
  expect(onMainDismiss).not.toHaveBeenCalled()
  stopFrame()
  stopMain()
})

test("a late parent can't infer as its owner a child that named it", () => {
  const listbox = el()
  const dialogTrigger = el(listbox)
  layerStack.add(layer(listbox, { id: "listbox", parentId: "dialog" }))
  layerStack.add(layer(el(), { id: "dialog", origins: [dialogTrigger] }))

  expect(layerStack.layers.find((entry) => entry.id === "dialog")?.parentId).toBeUndefined()
  expect(layerStack.descendantsOf("dialog").map((entry) => entry.id)).toEqual(["listbox"])
})

test("a known opener wins over where the content is mounted", () => {
  const b = el()
  const a = el()
  const triggerInB = el(b)
  layerStack.add(layer(b, { id: "b", parentId: null }))
  layerStack.add(layer(a, { id: "a", parentId: null }))

  const stop = trackDismissableElement(el(a), {
    id: "popover",
    getOpeningElement: () => triggerInB,
    onLayerChange: noop,
    onDismiss: noop,
  })

  expect(layerStack.layers.find((entry) => entry.id === "popover")?.parentId).toBe("b")
  stop()
})

test("opened without an opener, an inactive trigger doesn't decide the owner", () => {
  const a = el()
  const b = el()
  const triggerInA = el(a)
  layerStack.add(layer(a, { id: "a", parentId: null }))
  layerStack.add(layer(b, { id: "b", parentId: null }))

  const stop = trackDismissableElement(el(), {
    id: "popover",
    exclude: [triggerInA],
    getOpeningElement: () => null,
    onLayerChange: noop,
    onDismiss: noop,
  })

  expect(layerStack.layers.find((entry) => entry.id === "popover")?.parentId).toBeUndefined()
  stop()
})

test("opened without an opener, content mounted inside a layer belongs to it", () => {
  const a = el()
  layerStack.add(layer(a, { id: "a", parentId: null }))
  layerStack.add(layer(el(), { id: "b", parentId: null }))

  const stop = trackDismissableElement(el(a), {
    id: "popover",
    getOpeningElement: () => null,
    onLayerChange: noop,
    onDismiss: noop,
  })

  expect(layerStack.layers.find((entry) => entry.id === "popover")?.parentId).toBe("a")
  stop()
})
