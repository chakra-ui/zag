// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { collection } from "../src/scroll-picker.collection"
import { connect } from "../src/scroll-picker.connect"
import { machine } from "../src/scroll-picker.machine"

const normalizeProps = createNormalizer((props) => props) as any

// Rows: react 0, vue 1, svelte 2, solid 3, angular 4 (disabled), preact 5, lit 6
const frameworks = collection({
  items: ["react", "vue", "svelte", "solid", "angular", "preact", "lit"],
  isItemDisabled: (item) => item === "angular",
})

const ITEM_HEIGHT = 36

interface LayoutOptions {
  /** The viewport's height; 0 while it's hidden */
  height?: number
  /** How far the viewport can scroll */
  maxTop?: number
}

/**
 * Lays the viewport out as a browser would: 5 rows of 36px. A smooth scroll never moves on its own,
 * like one the browser drops; the test moves the viewport itself.
 */
function layOut(viewport: HTMLElement, options: LayoutOptions = {}) {
  const { height = 180, maxTop = 6 * ITEM_HEIGHT } = options
  Object.defineProperties(viewport, {
    clientHeight: { value: height, configurable: true },
    scrollHeight: { value: height + maxTop, configurable: true },
  })
  viewport.scrollTo = (({ top, behavior }: ScrollToOptions) => {
    if (behavior !== "smooth") viewport.scrollTop = top!
  }) as typeof viewport.scrollTo
}

function setup(layout: LayoutOptions = {}) {
  // The browser's own `scrollend`, which arrives after the scroll that caused it
  Object.defineProperty(window, "onscrollend", { value: null, configurable: true })

  const viewport = document.createElement("div")
  viewport.id = "picker:viewport"
  document.body.append(viewport)
  layOut(viewport, layout)

  const onValueChange = vi.fn()
  const service = new VanillaMachine(machine, {
    id: "picker",
    collection: frameworks,
    defaultValue: "svelte",
    itemHeight: ITEM_HEIGHT,
    onValueChange,
  })
  service.start()

  const api = () => connect(service.service, normalizeProps)
  const getState = () => service.state.get()
  const changes = () => onValueChange.mock.calls.map(([details]) => `${details.value} (${details.reason})`)

  /** Moves the viewport and sends what the browser sends for it */
  async function scrollTo(top: number) {
    viewport.scrollTop = top
    viewport.dispatchEvent(new Event("scroll"))
    await wait()
  }

  async function scrollEnd() {
    viewport.dispatchEvent(new Event("scrollend"))
    await wait()
  }

  return { service, viewport, api, getState, changes, scrollTo, scrollEnd }
}

/** Lets the machine handle what was sent, and runs timers due within `ms` */
const wait = (ms = 0) => vi.advanceTimersByTimeAsync(ms)

afterEach(() => {
  document.body.innerHTML = ""
  vi.useRealTimers()
})

describe("scroll-picker / flick", () => {
  test("a drag grabbed mid-settle steps from where it lands, not the old target", async () => {
    vi.useFakeTimers()
    const { service, api, changes } = setup()

    api().setValue("lit")
    await wait()
    service.send({ type: "VIEWPORT.POINTER_DOWN", point: { x: 0, y: 100 }, pointerId: 1 })
    service.send({ type: "DRAG.END", moved: false, velocity: { x: 0, y: 0 } })
    await wait()

    api()
      .getViewportProps()
      .onKeyDown(new KeyboardEvent("keydown", { key: "ArrowDown", cancelable: true }))
    await wait()
    expect(changes()).toEqual(["lit (script)", "solid (keyboard)"])
  })

  test("a scroll end left over from the drag doesn't commit the row the settle passes", async () => {
    vi.useFakeTimers()
    const { service, getState, changes, scrollTo, scrollEnd } = setup()

    service.send({ type: "VIEWPORT.POINTER_DOWN", point: { x: 0, y: 100 }, pointerId: 1 })
    service.send({ type: "DRAG.MOVE", offset: { x: 0, y: -30 } })
    service.send({ type: "DRAG.END", moved: true, velocity: { x: 0, y: -0.4 } })
    await wait()
    expect(changes()).toEqual(["preact (drag)"])
    expect(getState()).toBe("settling")

    // The drag's last scroll is painted, and ends, after the release
    await scrollTo(102)
    await scrollEnd()
    expect(changes()).toEqual(["preact (drag)"])
    expect(getState()).toBe("settling")

    await scrollTo(5 * ITEM_HEIGHT)
    await scrollEnd()
    expect(getState()).toBe("idle")
    expect(changes()).toEqual(["preact (drag)"])
  })
})

describe("scroll-picker / settle", () => {
  test("a settle the browser drops lands on its target once scrolling goes quiet", async () => {
    vi.useFakeTimers()
    const { viewport, api, getState, changes } = setup()

    api().setValue("solid")
    await wait()
    expect(getState()).toBe("settling")

    await wait(120)
    expect(viewport.scrollTop).toBe(3 * ITEM_HEIGHT)
    expect(getState()).toBe("idle")
    expect(changes()).toEqual(["solid (script)"])
  })

  test("a settle that can't reach its target ends at the furthest the viewport scrolls", async () => {
    vi.useFakeTimers()
    const { viewport, api, getState } = setup({ maxTop: 4 * ITEM_HEIGHT })

    api().setValue("lit")
    await wait()
    await wait(120)
    expect(viewport.scrollTop).toBe(4 * ITEM_HEIGHT)
    expect(getState()).toBe("idle")
  })

  test("a middle-button press during a settle leaves the list where the hand has it", async () => {
    vi.useFakeTimers()
    const { viewport, api, getState } = setup()

    api().setValue("solid")
    await wait()
    viewport.dispatchEvent(new MouseEvent("pointerdown", { button: 1 }))
    await wait()
    expect(getState()).toBe("idle")

    await wait(120)
    expect(viewport.scrollTop).toBe(2 * ITEM_HEIGHT)
  })

  test("a wheel across the list, or a Shift+wheel off macOS, leaves the settle to land", async () => {
    vi.useFakeTimers()
    const { viewport, api, getState } = setup()

    api().setValue("solid")
    await wait()
    viewport.dispatchEvent(new WheelEvent("wheel", { deltaX: 40 }))
    viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: 40, shiftKey: true }))
    await wait()
    expect(getState()).toBe("settling")

    await wait(120)
    expect(viewport.scrollTop).toBe(3 * ITEM_HEIGHT)
  })

  test("a wheel down the list hands the scroll to the user, who settles on the enabled row it leans to", async () => {
    vi.useFakeTimers()
    const { viewport, api, getState, changes, scrollTo, scrollEnd } = setup()

    api().setValue("solid")
    await wait()
    viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: 40 }))
    await wait()
    expect(getState()).toBe("idle")

    // Stops just past the disabled row; an end this soon after a wheel waits for scrolling to pause
    await scrollTo(150)
    await scrollEnd()
    await wait(150)
    expect(changes()).toEqual(["solid (script)", "preact (scroll)"])
  })
})

describe("scroll-picker / mount", () => {
  test("mounted hidden, the scroll as it shows jumps to the value and changes nothing", async () => {
    vi.useFakeTimers()
    const { viewport, changes } = setup({ height: 0 })

    layOut(viewport)
    viewport.dispatchEvent(new Event("scroll"))
    await wait()
    expect(viewport.scrollTop).toBe(2 * ITEM_HEIGHT)

    await wait(200)
    expect(changes()).toEqual([])
  })
})

describe("scroll-picker / keyboard", () => {
  test("Page Down reports the row it moves to", async () => {
    vi.useFakeTimers()
    const { api, changes } = setup()

    const event = new KeyboardEvent("keydown", { key: "PageDown", cancelable: true })
    api().getViewportProps().onKeyDown(event)
    await wait()
    expect(changes()).toEqual(["lit (keyboard)"])
  })
})
