// @vitest-environment jsdom

import { VanillaMachine } from "@zag-js/vanilla"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { machine } from "../src/carousel.machine"

class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", Observer)
  vi.stubGlobal("ResizeObserver", Observer)
  document.body.innerHTML = `<div id="carousel:test:item-group"><div data-part="item" data-index="0"></div></div>`
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ""
})

test("unmounting before the first measure cleans up", async () => {
  const service = new VanillaMachine(machine, { id: "test", slideCount: 1 })
  service.start()
  await Promise.resolve()
  expect(() => service.stop()).not.toThrow()
})
