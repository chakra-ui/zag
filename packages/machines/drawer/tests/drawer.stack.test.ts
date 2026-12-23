import { describe, expect, test, vi } from "vitest"
import { createStack } from "../src/drawer.stack"

async function flushMicrotask() {
  await Promise.resolve()
}

describe("@zag-js/drawer stack", () => {
  test("tracks open state and count", async () => {
    const stack = createStack()
    stack.register("a")
    stack.setOpen("a", true)

    await flushMicrotask()

    expect(stack.getSnapshot()).toEqual({
      active: true,
      openCount: 1,
      swipeProgress: 0,
      frontmostHeight: 0,
    })
  })

  test("resolves frontmost height from latest open drawer", async () => {
    const stack = createStack()
    stack.register("a")
    stack.setOpen("a", true)
    stack.setHeight("a", 180)
    stack.register("b")
    stack.setOpen("b", true)
    stack.setHeight("b", 320)

    await flushMicrotask()

    expect(stack.getSnapshot().frontmostHeight).toBe(320)
  })

  test("uses frontmost swiping progress and clamps range", async () => {
    const stack = createStack()
    stack.register("a")
    stack.setOpen("a", true)
    stack.setHeight("a", 180)
    stack.setSwipe("a", true, 5)

    await flushMicrotask()
    expect(stack.getSnapshot().swipeProgress).toBe(1)

    stack.register("b")
    stack.setOpen("b", true)
    stack.setHeight("b", 320)
    stack.setSwipe("b", true, -1)

    await flushMicrotask()
    expect(stack.getSnapshot().swipeProgress).toBe(0)
  })

  test("batches notifications in the same tick", async () => {
    const stack = createStack()
    const listener = vi.fn()
    stack.subscribe(listener)

    stack.register("a")
    stack.setOpen("a", true)
    stack.setHeight("a", 200)
    stack.setSwipe("a", true, 0.4)

    expect(listener).toHaveBeenCalledTimes(0)

    await flushMicrotask()

    expect(listener).toHaveBeenCalledTimes(1)
    expect(stack.getSnapshot()).toEqual({
      active: true,
      openCount: 1,
      swipeProgress: 0.4,
      frontmostHeight: 200,
    })
  })

  test("supports unsubscribe", async () => {
    const stack = createStack()
    const listener = vi.fn()
    const unsubscribe = stack.subscribe(listener)

    stack.register("a")
    stack.setOpen("a", true)
    await flushMicrotask()

    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    stack.setOpen("a", false)
    await flushMicrotask()

    expect(listener).toHaveBeenCalledTimes(1)
  })
})

describe("@zag-js/drawer nested swipe progress", () => {
  test("exposes --drawer-swipe-progress on content props while a frontmost drawer is swiping", async () => {
    const { connect } = await import("../src/drawer.connect")
    const makeService = (nestedMetrics: Record<string, unknown>) =>
      ({
        state: { matches: (value: string) => value === "open", hasTag: () => false },
        send: vi.fn(),
        prop: (key: string) =>
          ({
            modal: true,
            draggable: true,
            swipeDirection: "down",
            closeOnInteractOutside: true,
            closeOnEscape: true,
            dir: "ltr",
            id: "drawer-a",
          })[key],
        scope: { id: "drawer-a", ids: {} },
        context: {
          get: (key: string) =>
            ({
              dragOffset: null,
              snapPoint: null,
              contentSize: 200,
              viewportSize: 800,
              rootFontSize: 16,
              swipeStrength: 1,
              rendered: { title: false, description: false },
              nestedMetrics,
            })[key],
        },
        computed: (key: string) =>
          ({
            physicalSwipeDirection: "down",
            snapPoints: [],
            activeSnapPointOffset: 0,
            swipeProgress: 0,
            swipeOffset: 0,
            drawerId: "drawer-a",
          })[key],
        refs: { get: () => null },
      }) as any

    const normalize = { element: (props: any) => props, button: (props: any) => props } as any

    const idle = connect(
      makeService({ count: 1, height: 200, frontmostHeight: 320, open: true, swiping: false, swipeProgress: 0 }),
      normalize,
    )
    expect(idle.getContentProps().style?.["--drawer-swipe-progress"]).toBeUndefined()

    const swiping = connect(
      makeService({ count: 1, height: 200, frontmostHeight: 320, open: true, swiping: true, swipeProgress: 0.45 }),
      normalize,
    )
    expect(swiping.getContentProps().style?.["--drawer-swipe-progress"]).toBe("0.45")
  })
})
