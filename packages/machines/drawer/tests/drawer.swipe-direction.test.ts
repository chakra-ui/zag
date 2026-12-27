import { describe, expect, test, vi } from "vitest"
import { SwipeSession, type PhysicalSwipeDirection } from "../src/utils/session"

describe("SwipeSession dynamic swipeDirection", () => {
  test("reads updated swipeDirection on subsequent pointer moves and ends", () => {
    const doc = new EventTarget() as unknown as Document
    let currentDirection: PhysicalSwipeDirection = "down"
    const onMove = vi.fn()
    const onEnd = vi.fn()
    const onCancel = vi.fn()

    const session = new SwipeSession()
    const cleanup = session.bind({
      getDoc: () => doc,
      swipeDirection: () => currentDirection,
      onMove,
      onEnd,
      onCancel,
    })

    const moveEvent = Object.assign(new Event("pointermove"), {
      clientX: 10,
      clientY: 20,
      pageX: 10,
      pageY: 20,
      pointerType: "mouse",
    })
    const upEvent = Object.assign(new Event("pointerup"), {
      clientX: 10,
      clientY: 40,
      pageX: 10,
      pageY: 40,
      pointerType: "mouse",
    })

    doc.dispatchEvent(moveEvent)
    expect(onMove).toHaveBeenLastCalledWith(
      expect.objectContaining({ swipeDirection: "down", axis: "y" }),
    )

    currentDirection = "up"
    doc.dispatchEvent(moveEvent)
    expect(onMove).toHaveBeenLastCalledWith(
      expect.objectContaining({ swipeDirection: "up", axis: "y" }),
    )

    doc.dispatchEvent(upEvent)
    expect(onEnd).toHaveBeenLastCalledWith(
      expect.objectContaining({ swipeDirection: "up" }),
    )

    currentDirection = "left"
    doc.dispatchEvent(moveEvent)
    expect(onMove).toHaveBeenLastCalledWith(
      expect.objectContaining({ swipeDirection: "left", axis: "x" }),
    )

    cleanup()
  })
})
