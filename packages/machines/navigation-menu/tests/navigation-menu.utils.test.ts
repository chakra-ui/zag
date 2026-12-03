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
    expect(isAlongList([0, 0], [30, 5], "horizontal")).toBe(true)
  })

  test("a move with some travel toward the viewport doesn't", () => {
    expect(isAlongList([0, 0], [30, 12], "horizontal")).toBe(false)
  })

  test("a mostly vertical move runs along a vertical list", () => {
    expect(isAlongList([0, 0], [5, 30], "vertical")).toBe(true)
    expect(isAlongList([0, 0], [30, 5], "vertical")).toBe(false)
  })

  test("is false without a previous point", () => {
    expect(isAlongList(null, [30, 0], "horizontal")).toBe(false)
  })
})

describe("isInSafeArea", () => {
  const viewport = rect(0, 100, 400, 200)

  test("a point between the exit point and the viewport, closing in, is inside", () => {
    const area = { exitPoint: [200, 50] as [number, number], lastPoint: [200, 50] as [number, number] }
    expect(isInSafeArea(area, [210, 70], viewport, "horizontal")).toBe(true)
  })

  test("the exit point itself is inside", () => {
    const area = { exitPoint: [200, 50] as [number, number], lastPoint: [200, 50] as [number, number] }
    expect(isInSafeArea(area, [200, 50], viewport, "horizontal")).toBe(true)
  })

  test("a point off to the side of the path is outside", () => {
    const area = { exitPoint: [200, 50] as [number, number], lastPoint: [200, 50] as [number, number] }
    expect(isInSafeArea(area, [5, 55], viewport, "horizontal")).toBe(false)
  })

  test("a point moving away from the viewport is outside", () => {
    const area = { exitPoint: [200, 50] as [number, number], lastPoint: [210, 70] as [number, number] }
    expect(isInSafeArea(area, [212, 60], viewport, "horizontal")).toBe(false)
  })

  test("aims at the near edge of a viewport beside a vertical list", () => {
    const area = { exitPoint: [250, 100] as [number, number], lastPoint: [250, 100] as [number, number] }
    expect(isInSafeArea(area, [270, 110], rect(300, 0, 200, 200), "vertical")).toBe(true)
    expect(isInSafeArea(area, [270, 10], rect(300, 0, 200, 200), "vertical")).toBe(false)
  })
})

describe("isInBridge", () => {
  const trigger = rect(100, 0, 80, 30)
  const viewport = rect(0, 45, 400, 200)

  test("covers the gap between the trigger and the viewport", () => {
    expect(isInBridge(trigger, viewport, [140, 38])).toBe(true)
  })

  test("covers a diagonal toward the viewport's corner", () => {
    expect(isInBridge(trigger, viewport, [60, 40])).toBe(true)
  })

  test("excludes points above the trigger or past the viewport", () => {
    expect(isInBridge(trigger, viewport, [140, -20])).toBe(false)
    expect(isInBridge(trigger, viewport, [500, 38])).toBe(false)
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
