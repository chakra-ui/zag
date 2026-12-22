// @vitest-environment jsdom

import { afterEach, expect, test, vi } from "vitest"
import { trackDismissableElement } from "../src/dismissable-layer"
import { layerStack } from "../src/layer-stack"

function frame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

async function settle() {
  await frame()
  await frame()
  await frame()
}

function press(target: Element) {
  target.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, composed: true }))
}

async function setup() {
  const parent = document.createElement("div")
  const child = document.createElement("div")
  const childItem = document.createElement("button")
  child.append(childItem)
  const outside = document.createElement("button")
  document.body.append(parent, child, outside)
  const onParentDismiss = vi.fn()
  const stopParent = trackDismissableElement(parent, { defer: true, onDismiss: onParentDismiss })
  const stopChild = trackDismissableElement(child, { defer: true, onDismiss: vi.fn() })
  await settle()
  return { childItem, outside, onParentDismiss, stopParent, stopChild }
}

afterEach(async () => {
  layerStack.layers.slice().forEach((layer) => layerStack.remove(layer.node))
  document.body.innerHTML = ""
  await settle()
})

test("a press outside right after a nested layer closes dismisses the parent", async () => {
  const { outside, onParentDismiss, stopParent, stopChild } = await setup()

  stopChild()
  press(outside)

  await settle()
  expect(onParentDismiss).toHaveBeenCalledTimes(1)
  stopParent()
})

test("a press in a nested layer that closes before the check keeps the parent open", async () => {
  const { childItem, onParentDismiss, stopParent, stopChild } = await setup()

  press(childItem)
  stopChild()

  await settle()
  expect(onParentDismiss).not.toHaveBeenCalled()
  stopParent()
})

test("focus moving out while a nested layer closes keeps the parent open", async () => {
  const { outside, onParentDismiss, stopParent, stopChild } = await setup()

  stopChild()
  outside.focus()

  await settle()
  expect(onParentDismiss).not.toHaveBeenCalled()
  stopParent()
})
