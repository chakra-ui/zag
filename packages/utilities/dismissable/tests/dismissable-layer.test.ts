// @vitest-environment jsdom

import { noop } from "@zag-js/utils"
import { afterEach, describe, expect, test, vi } from "vitest"
import { trackDismissableElement } from "../src/dismissable-layer"
import { layerStack } from "../src/layer-stack"

function raf() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

function pressEscape() {
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))
}

function mountNode() {
  const node = document.createElement("div")
  document.body.appendChild(node)
  return node
}

function resetStack() {
  while (layerStack.count() > 0) {
    const first = layerStack.layers[0]
    if (first) layerStack.remove(first.node)
  }
}

describe("trackDismissableElement", () => {
  afterEach(() => {
    resetStack()
    document.body.innerHTML = ""
  })

  test("registers escape handler on the microtask when the node is already available", async () => {
    const node = mountNode()
    const onDismiss = vi.fn()

    // `defer: true` is what every machine passes (dialog, popover, menu, ...)
    const cleanup = trackDismissableElement(node, { defer: true, onDismiss })

    // registration is always deferred to the microtask so a re-parented node is
    // re-resolved after commit — still before any frame, so Escape works pre-paint
    await Promise.resolve()

    pressEscape()
    expect(onDismiss).toHaveBeenCalledTimes(1)

    cleanup()
  })

  test("adds the layer to the stack on the microtask when the node is already available", async () => {
    const node = mountNode()

    const cleanup = trackDismissableElement(node, { defer: true, onDismiss: noop })

    await Promise.resolve()
    expect(layerStack.isTopMost(node)).toBe(true)

    cleanup()
  })

  // the real-world path: machine effects run before the framework commits the content,
  // so the node is always null at call time and only appears in the following render
  test("registers on the microtask tick, without waiting a frame, once the node commits", async () => {
    let node: HTMLElement | null = null
    const onDismiss = vi.fn()

    const cleanup = trackDismissableElement(() => node, {
      defer: true,
      onDismiss,
      warnOnMissingNode: false,
    })

    node = mountNode()
    await Promise.resolve()

    pressEscape()
    expect(onDismiss).toHaveBeenCalledTimes(1)

    cleanup()
  })

  test("falls back to a frame when the node has still not committed by the microtask", async () => {
    let node: HTMLElement | null = null
    const onDismiss = vi.fn()

    const cleanup = trackDismissableElement(() => node, {
      defer: true,
      onDismiss,
      warnOnMissingNode: false,
    })

    await Promise.resolve()
    node = mountNode()
    await raf()

    pressEscape()
    expect(onDismiss).toHaveBeenCalledTimes(1)

    cleanup()
  })

  test("does not register when cleanup runs before the node commits", async () => {
    let node: HTMLElement | null = null
    const onDismiss = vi.fn()

    const cleanup = trackDismissableElement(() => node, {
      defer: true,
      onDismiss,
      warnOnMissingNode: false,
    })
    cleanup()

    node = mountNode()
    await Promise.resolve()
    await raf()

    pressEscape()
    expect(onDismiss).not.toHaveBeenCalled()
    expect(layerStack.isTopMost(node)).toBe(false)
  })

  test("cleanup removes the layer and unregisters escape", async () => {
    const node = mountNode()
    const onDismiss = vi.fn()

    const cleanup = trackDismissableElement(node, { defer: true, onDismiss })
    cleanup()
    await raf()

    pressEscape()
    expect(onDismiss).not.toHaveBeenCalled()
    expect(layerStack.isTopMost(node)).toBe(false)
  })

  test("dismisses on an outside press that opens a pointer-blocking layer before the deferred check", async () => {
    const node = mountNode()
    const outside = mountNode()
    const onDismiss = vi.fn()

    const cleanup = trackDismissableElement(node, { defer: true, onDismiss })
    // the layer registers, then interact-outside attaches its pointerdown listener in a timeout
    await raf()
    await new Promise((resolve) => setTimeout(resolve, 0))

    // the pressed element opens a modal dialog before the deferred outside check runs
    let cleanupDialog: VoidFunction | undefined
    outside.addEventListener("pointerdown", () => {
      cleanupDialog = trackDismissableElement(mountNode(), { pointerBlocking: true, onDismiss: noop })
    })
    outside.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, clientX: 1, clientY: 1 }))

    await raf()
    await raf()
    expect(onDismiss).toHaveBeenCalledTimes(1)

    cleanupDialog?.()
    cleanup()
  })
})
