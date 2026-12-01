// @vitest-environment jsdom

import { afterEach, expect, test, vi } from "vitest"

// a fresh module graph per import, like two copies of dom-query on one page
async function loadCopy<T>(path: string): Promise<T> {
  vi.resetModules()
  return import(/* @vite-ignore */ path)
}

afterEach(() => {
  document.body.removeAttribute("style")
  document.body.removeAttribute("data-scroll-lock")
  document.documentElement.removeAttribute("style")
})

test("two copies of the scroll lock share one lock count", async () => {
  const a = await loadCopy<typeof import("../src/scroll-lock")>("../src/scroll-lock")
  const b = await loadCopy<typeof import("../src/scroll-lock")>("../src/scroll-lock")
  expect(a.lockScroll).not.toBe(b.lockScroll)

  const releaseA = a.lockScroll(document)
  const releaseB = b.lockScroll(document)

  releaseA()
  expect(document.body.hasAttribute("data-scroll-lock")).toBe(true)
  releaseB()
  expect(document.body.hasAttribute("data-scroll-lock")).toBe(false)
})

test("two copies of the layer stack see the same layers", async () => {
  const a = await loadCopy<typeof import("../src/dismissable/layer-stack")>("../src/dismissable/layer-stack")
  const b = await loadCopy<typeof import("../src/dismissable/layer-stack")>("../src/dismissable/layer-stack")
  expect(a.layerStack).not.toBe(b.layerStack)
  expect(a.layerStack.layers).toBe(b.layerStack.layers)
})
