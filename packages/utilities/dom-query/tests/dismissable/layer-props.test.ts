import { describe, expect, test } from "vitest"
import type { LayerSnapshot } from "../../src/dismissable/layer-stack"
import {
  getDismissableLayerAttrs,
  getDismissableLayerStyle,
  getDismissablePositionerStyle,
} from "../../src/dismissable/layer-props"

const inactiveLayer: LayerSnapshot = {
  active: false,
  type: "dialog",
  index: 1,
  nested: true,
  hasNested: true,
  nestedCount: 1,
  blocking: false,
  blocked: false,
}

const modalLayer: LayerSnapshot = { ...inactiveLayer, active: true, blocking: true }

describe("layer props", () => {
  test("keeps the layer index but clears nesting metadata for inactive layers", () => {
    expect(getDismissableLayerAttrs(inactiveLayer)).toEqual({
      "data-nested": undefined,
      "data-has-nested": undefined,
    })
    expect(getDismissableLayerStyle(inactiveLayer, { pointerEvents: true })).toEqual({
      "--layer-index": "1",
      "--nested-layer-count": undefined,
      pointerEvents: undefined,
    })
  })

  test("a modal's positioner takes pointer events", () => {
    expect(getDismissablePositionerStyle(modalLayer).pointerEvents).toBe("auto")
  })

  test("a positioner lets presses through when it isn't modal, is covered by a modal, or is closed", () => {
    expect(getDismissablePositionerStyle({ ...modalLayer, blocking: false }).pointerEvents).toBe("none")
    expect(getDismissablePositionerStyle({ ...modalLayer, blocked: true }).pointerEvents).toBe("none")
    expect(getDismissablePositionerStyle(inactiveLayer).pointerEvents).toBe("none")
    expect(getDismissablePositionerStyle(null).pointerEvents).toBe("none")
  })
})
