import { describe, expect, test } from "vitest"
import {
  getPositioningKey,
  getViewportPlacement,
  isAlongList,
  isInBridge,
  isInSafeArea,
} from "../src/navigation-menu.utils"

function rect(x: number, y: number, width: number, height: number) {
  return { x, y, width, height, left: x, top: y, right: x + width, bottom: y + height } as DOMRect
}

describe("getViewportPlacement", () => {
  test("sits below the trigger in a horizontal menu", () => {
    expect(
      getViewportPlacement({ placement: undefined, orientation: "horizontal", dir: "ltr", align: undefined }),
    ).toBe("bottom")
  })

  test("adds the align, except center", () => {
    expect(getViewportPlacement({ placement: undefined, orientation: "horizontal", dir: "ltr", align: "start" })).toBe(
      "bottom-start",
    )
    expect(getViewportPlacement({ placement: undefined, orientation: "horizontal", dir: "ltr", align: "center" })).toBe(
      "bottom",
    )
  })

  test("sits on the inline-end side in a vertical menu", () => {
    expect(getViewportPlacement({ placement: undefined, orientation: "vertical", dir: "ltr", align: undefined })).toBe(
      "right",
    )
    expect(getViewportPlacement({ placement: undefined, orientation: "vertical", dir: "rtl", align: undefined })).toBe(
      "left",
    )
  })

  test("an explicit placement wins", () => {
    expect(getViewportPlacement({ placement: "top-end", orientation: "horizontal", dir: "ltr", align: "start" })).toBe(
      "top-end",
    )
  })
})

describe("isAlongList", () => {
  test("a mostly sideways move runs along a horizontal list", () => {
    expect(isAlongList({ x: 0, y: 0 }, { x: 30, y: 5 }, "horizontal")).toBe(true)
  })

  test("a move with some travel toward the viewport doesn't", () => {
    expect(isAlongList({ x: 0, y: 0 }, { x: 30, y: 12 }, "horizontal")).toBe(false)
  })

  test("a mostly vertical move runs along a vertical list", () => {
    expect(isAlongList({ x: 0, y: 0 }, { x: 5, y: 30 }, "vertical")).toBe(true)
    expect(isAlongList({ x: 0, y: 0 }, { x: 30, y: 5 }, "vertical")).toBe(false)
  })

  test("is false without a previous point", () => {
    expect(isAlongList(null, { x: 30, y: 0 }, "horizontal")).toBe(false)
  })
})

describe("isInSafeArea", () => {
  const viewport = rect(0, 100, 400, 200)

  test("a point between the exit point and the viewport, closing in, is inside", () => {
    const area = { exitPoint: { x: 200, y: 50 }, lastPoint: { x: 200, y: 50 } }
    expect(isInSafeArea(area, { x: 210, y: 70 }, viewport, "horizontal")).toBe(true)
  })

  test("the exit point itself is inside", () => {
    const area = { exitPoint: { x: 200, y: 50 }, lastPoint: { x: 200, y: 50 } }
    expect(isInSafeArea(area, { x: 200, y: 50 }, viewport, "horizontal")).toBe(true)
  })

  test("a point off to the side of the path is outside", () => {
    const area = { exitPoint: { x: 200, y: 50 }, lastPoint: { x: 200, y: 50 } }
    expect(isInSafeArea(area, { x: 5, y: 55 }, viewport, "horizontal")).toBe(false)
  })

  test("a point moving away from the viewport is outside", () => {
    const area = { exitPoint: { x: 200, y: 50 }, lastPoint: { x: 210, y: 70 } }
    expect(isInSafeArea(area, { x: 212, y: 60 }, viewport, "horizontal")).toBe(false)
  })

  test("aims at the near edge of a viewport beside a vertical list", () => {
    const area = { exitPoint: { x: 250, y: 100 }, lastPoint: { x: 250, y: 100 } }
    expect(isInSafeArea(area, { x: 270, y: 110 }, rect(300, 0, 200, 200), "vertical")).toBe(true)
    expect(isInSafeArea(area, { x: 270, y: 10 }, rect(300, 0, 200, 200), "vertical")).toBe(false)
  })
})

describe("isInBridge", () => {
  const trigger = rect(100, 0, 80, 30)
  const viewport = rect(0, 45, 400, 200)

  test("covers the gap between the trigger and the viewport", () => {
    expect(isInBridge(trigger, viewport, { x: 140, y: 38 })).toBe(true)
  })

  test("covers a diagonal toward the viewport's corner", () => {
    expect(isInBridge(trigger, viewport, { x: 60, y: 40 })).toBe(true)
  })

  test("excludes points above the trigger or past the viewport", () => {
    expect(isInBridge(trigger, viewport, { x: 140, y: -20 })).toBe(false)
    expect(isInBridge(trigger, viewport, { x: 500, y: 38 })).toBe(false)
  })
})

describe("getPositioningKey", () => {
  test("changes when an option changes", () => {
    expect(getPositioningKey({ gutter: 8 })).not.toBe(getPositioningKey({ gutter: 12 }))
    expect(getPositioningKey({ offset: { mainAxis: 4 } })).not.toBe(getPositioningKey({ offset: { crossAxis: 4 } }))
  })

  test("ignores callbacks", () => {
    expect(getPositioningKey({ gutter: 8, onComplete() {} })).toBe(getPositioningKey({ gutter: 8 }))
  })

  test("ignores a boundary element", () => {
    // stands in for an element carrying a circular framework property
    const boundary: Record<string, unknown> = { nodeType: 1 }
    boundary.self = boundary
    expect(getPositioningKey({ gutter: 8, boundary: boundary as unknown as Element })).toBe(
      getPositioningKey({ gutter: 8 }),
    )
  })
})
