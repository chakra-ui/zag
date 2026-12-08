// @vitest-environment jsdom

import type { ComputePositionReturn, Middleware } from "@floating-ui/dom"
import { afterEach, describe, expect, test } from "vitest"
import { getPlacement } from "../src"

// Holds each computation until its gate opens
function createGates() {
  const pending: Array<{ open: VoidFunction; promise: Promise<void> }> = []
  const middleware: Middleware = {
    name: "gate",
    async fn(state) {
      await pending[state.middlewareData.request.id - 1].promise
      return {}
    },
  }
  const add = () => {
    let open!: VoidFunction
    const promise = new Promise<void>((resolve) => (open = resolve))
    pending.push({ open, promise })
  }
  return { middleware, add, pending }
}

const requestOf = (data: ComputePositionReturn) => data.middlewareData.request.id as number

function setup() {
  const reference = document.createElement("button")
  const floating = document.createElement("div")
  const arrow = document.createElement("div")
  floating.append(arrow)
  document.body.append(reference, floating)
  return { reference, floating, arrow }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

afterEach(() => {
  document.body.innerHTML = ""
})

describe("getPlacement", () => {
  test("an older computation can't overwrite a newer one", async () => {
    const { reference, floating, arrow } = setup()
    const gates = createGates()
    gates.add()
    gates.add()
    const completed: number[] = []

    const placement = getPlacement(reference, floating, {
      listeners: false,
      middleware: [gates.middleware],
      getArrowElement: () => arrow,
      onComplete: (data) => completed.push(requestOf(data)),
    })
    const update = placement.update()

    gates.pending[1].open()
    await update
    expect(completed).toEqual([2])
    expect(floating.style.getPropertyValue("--transform-origin")).not.toBe("")

    floating.style.removeProperty("--transform-origin")
    arrow.removeAttribute("style")
    gates.pending[0].open()
    await flush()

    expect(completed).toEqual([2])
    expect(floating.style.getPropertyValue("--transform-origin")).toBe("")
    expect(arrow.getAttribute("style")).toBeNull()
    placement()
  })

  test("a computation that resolves after cleanup writes nothing", async () => {
    const { reference, floating } = setup()
    const gates = createGates()
    gates.add()
    const completed: number[] = []

    const placement = getPlacement(reference, floating, {
      listeners: false,
      middleware: [gates.middleware],
      onComplete: (data) => completed.push(requestOf(data)),
    })
    placement()
    gates.pending[0].open()
    await flush()

    expect(completed).toEqual([])
    expect(floating.getAttribute("style")).toBeNull()
  })

  test("a deferred session that's cleaned up before it starts never positions", async () => {
    const { reference, floating } = setup()
    const completed: number[] = []

    const placement = getPlacement(reference, floating, {
      defer: true,
      listeners: false,
      onComplete: (data) => completed.push(requestOf(data)),
    })
    placement()
    await placement.update()
    await new Promise((resolve) => requestAnimationFrame(resolve))
    await flush()

    expect(completed).toEqual([])
  })

  test("update computes the position again", async () => {
    const { reference, floating } = setup()
    const completed: number[] = []

    const placement = getPlacement(reference, floating, {
      listeners: false,
      onComplete: (data) => completed.push(requestOf(data)),
    })
    await flush()
    await placement.update()

    expect(completed).toHaveLength(2)
    placement()
    await placement.update()
    expect(completed).toHaveLength(2)
  })

  test("cleaning up in onComplete stops the position from being written", async () => {
    const { reference, floating } = setup()
    let placement!: ReturnType<typeof getPlacement>

    placement = getPlacement(reference, floating, {
      listeners: false,
      onComplete: () => placement(),
    })
    await flush()

    expect(floating.style.getPropertyValue("--x")).toBe("")
    expect(floating.style.getPropertyValue("--y")).toBe("")
  })

  test("a computation superseded in its own onComplete writes nothing", async () => {
    const { reference, floating } = setup()
    const gates = createGates()
    gates.add()
    gates.add()
    let placement!: ReturnType<typeof getPlacement>

    placement = getPlacement(reference, floating, {
      listeners: false,
      middleware: [gates.middleware],
      onComplete(data) {
        if (requestOf(data) === 1) placement.update()
      },
    })
    gates.pending[0].open()
    await flush()

    expect(floating.style.getPropertyValue("--x")).toBe("")
    placement()
  })

  test("a custom updatePosition that settles after cleanup doesn't report placed", async () => {
    const { reference, floating } = setup()
    const placed: boolean[] = []
    let settle!: VoidFunction

    const placement = getPlacement(reference, floating, {
      listeners: false,
      updatePosition: () => new Promise<void>((resolve) => (settle = resolve)),
      onPositioned: (data) => placed.push(data.placed),
    })
    placement()
    settle()
    await flush()

    expect(placed).toEqual([false])
  })
})

describe("getPlacement / arrow", () => {
  const point = { x: 100, y: 100, width: 0, height: 0 }

  test("without an arrow, an aligned placement stays on a point anchor", async () => {
    const { floating } = setup()
    const results: ComputePositionReturn[] = []

    getPlacement(null, floating, {
      listeners: false,
      placement: "bottom-start",
      gutter: 0,
      flip: false,
      slide: false,
      getAnchorRect: () => point,
      onComplete: (data) => results.push(data),
    })
    await flush()

    expect(results[0].x).toBe(100)
    expect(results[0].middlewareData.arrow).toBeUndefined()
  })

  test("the arrow keeps only the current side's offset when the side changes", async () => {
    const { reference, floating, arrow } = setup()

    const cleanup = getPlacement(reference, floating, {
      listeners: false,
      placement: "right",
      getArrowElement: () => arrow,
    })
    await flush()
    cleanup()
    expect(arrow.style.right).toContain("calc(100%")

    getPlacement(reference, floating, {
      listeners: false,
      placement: "left",
      getArrowElement: () => arrow,
    })
    await flush()
    expect(arrow.style.left).toContain("calc(100%")
    expect(arrow.style.right).toBe("")
  })
})
