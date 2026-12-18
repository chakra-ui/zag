// @vitest-environment jsdom

import { noop } from "@zag-js/utils/functions"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { trackDismissableElement, type Dismissable } from "../../src/dismissable"
import { installCloseWatcherFake } from "./close-watcher-fake"

// Scenarios ported from WPT's close-watcher tests, run against zag layers instead of raw watchers

let browser: ReturnType<typeof installCloseWatcherFake>
const openLayers = new Set<VoidFunction>()

interface LayerOptions {
  closeWatcher?: boolean
  dismissable?: Dismissable
}

function openLayer(options: LayerOptions = {}) {
  const el = document.createElement("div")
  document.body.append(el)
  const onDismiss = vi.fn()
  const stop = trackDismissableElement(el, {
    onLayerChange: noop,
    closeWatcher: options.closeWatcher ?? true,
    dismissable: options.dismissable,
    onDismiss: (details) => {
      onDismiss(details.reason)
      stop()
    },
  })
  openLayers.add(stop)
  return { onDismiss, close: stop }
}

// lets the watcher be made again after a close, and an Escape's keypress end
const nextTask = () => new Promise((resolve) => setTimeout(resolve))

beforeEach(() => {
  browser = installCloseWatcherFake(window)
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (Linux; Android 14) Chrome/131")
})

afterEach(async () => {
  openLayers.forEach((stop) => stop())
  openLayers.clear()
  await nextTask()
  browser.restore()
  vi.restoreAllMocks()
  document.body.innerHTML = ""
})

test("Back dismisses the layer with reason close-watcher", () => {
  const layer = openLayer()
  expect(browser.watchers()).toHaveLength(1)

  expect(browser.back()).toBe(true)
  expect(layer.onDismiss).toHaveBeenCalledWith("close-watcher")
  expect(browser.watchers()).toHaveLength(0)
})

test("the watcher is destroyed when the last layer closes another way", () => {
  const layer = openLayer()
  layer.close()

  expect(browser.watchers()).toHaveLength(0)
  expect(browser.back()).toBe(false)
})

// nn-CloseWatcher: two raw watchers made without activation share a group, and one Back closes both
test("two layers opened without activation close one Back at a time", async () => {
  const parent = openLayer()
  const child = openLayer()
  expect(browser.groups()).toEqual([["watcher1"]])

  browser.back()
  expect(child.onDismiss).toHaveBeenCalledTimes(1)
  expect(parent.onDismiss).not.toHaveBeenCalled()

  await nextTask()
  expect(browser.groups()).toEqual([["watcher2"]])

  browser.back()
  expect(parent.onDismiss).toHaveBeenCalledTimes(1)
  expect(browser.back()).toBe(false)
})

// n-closerequest-n
test("a layer opened after a Back gets a fresh watcher", () => {
  openLayer()
  browser.back()

  const second = openLayer()
  browser.back()
  expect(second.onDismiss).toHaveBeenCalledWith("close-watcher")
  // closing the last layer destroys the watcher inside its own `cancel`, so no `close` follows
  expect(browser.events).toEqual(["watcher1 cancel[cancelable=false]", "watcher2 cancel[cancelable=false]"])
})

// n-activate-preventDefault
test("a refused Back keeps the layer while the user has interacted, then closes it like <dialog>", () => {
  const layer = openLayer({ dismissable: (details) => details.reason !== "close-watcher" })
  browser.activate()

  browser.back()
  expect(browser.events).toEqual(["watcher1 cancel[cancelable=true]"])
  expect(layer.onDismiss).not.toHaveBeenCalled()
  expect(browser.watchers()).toHaveLength(1)

  // the refusal spent the activation, so this Back can't be refused
  browser.back()
  expect(browser.events).toEqual(["watcher1 cancel[cancelable=true]", "watcher1 cancel[cancelable=false]"])
  expect(layer.onDismiss).toHaveBeenCalledWith("close-watcher")
})

test("a refused Back closes the layer when the user hasn't interacted since it opened", () => {
  const layer = openLayer({ dismissable: (details) => details.reason !== "close-watcher" })

  browser.back()
  expect(browser.events).toEqual(["watcher1 cancel[cancelable=false]"])
  expect(layer.onDismiss).toHaveBeenCalledWith("close-watcher")
})

test("a refused Back over another layer closes only the top one", async () => {
  const parent = openLayer()
  const child = openLayer({ dismissable: (details) => details.reason !== "close-watcher" })

  browser.back()
  expect(child.onDismiss).toHaveBeenCalledWith("close-watcher")
  expect(parent.onDismiss).not.toHaveBeenCalled()

  await nextTask()
  expect(browser.watchers()).toHaveLength(1)
})

// like <dialog closedby="none">
test("a layer that's never dismissable gets no watcher, so Back leaves the page", () => {
  const layer = openLayer({ dismissable: false })

  expect(browser.back()).toBe(false)
  expect(layer.onDismiss).not.toHaveBeenCalled()
})

// esc-key/keydown: an Escape no one prevented is a close request too
test("an Escape the layer takes isn't a second close request", () => {
  const parent = openLayer()
  const child = openLayer()

  const event = browser.keydown("Escape")
  expect(event.defaultPrevented).toBe(true)
  expect(child.onDismiss).toHaveBeenCalledWith("escape-key")
  expect(parent.onDismiss).not.toHaveBeenCalled()
  expect(browser.events).toEqual([])
})

test("a refused Escape doesn't close the layer as Back", async () => {
  const layer = openLayer({ dismissable: (details) => details.reason !== "escape-key" })

  const event = browser.keydown("Escape")
  expect(event.defaultPrevented).toBe(false)
  expect(layer.onDismiss).not.toHaveBeenCalled()

  // the request used up the watcher; it's made again for the next Back
  await nextTask()
  expect(browser.watchers()).toHaveLength(1)
  browser.back()
  expect(layer.onDismiss).toHaveBeenCalledWith("close-watcher")
})

test("a refused Escape keeps the watcher when it can", async () => {
  openLayer({ dismissable: (details) => details.reason !== "escape-key" })
  browser.activate()

  browser.keydown("Escape")
  expect(browser.events).toEqual(["watcher1 cancel[cancelable=true]"])
  expect(browser.groups()).toEqual([["watcher1"]])
})

test("a layer that doesn't close on Back gets no watcher, so Back leaves the page", () => {
  const layer = openLayer({ closeWatcher: false })

  expect(browser.back()).toBe(false)
  expect(layer.onDismiss).not.toHaveBeenCalled()
})

test("Back skips a layer above that doesn't close on Back", () => {
  const dialog = openLayer()
  const hoverCard = openLayer({ closeWatcher: false })

  browser.back()
  expect(dialog.onDismiss).toHaveBeenCalledWith("close-watcher")
  expect(hoverCard.onDismiss).not.toHaveBeenCalled()
})

test("no watcher off Android", () => {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (Macintosh) Chrome/131")
  openLayer()

  expect(browser.watchers()).toHaveLength(0)
})
