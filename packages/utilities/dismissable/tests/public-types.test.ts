// @vitest-environment jsdom

import { describe, expect, test } from "vitest"
import type { LayerDismissEvent, LayerDismissEventDetail } from "../src"

describe("public types", () => {
  test("exports LayerDismissEvent from the package entry", () => {
    const detail: LayerDismissEventDetail = {
      originalLayer: document.body,
      targetLayer: undefined,
      originalIndex: 0,
      targetIndex: -1,
    }

    const event: LayerDismissEvent = new CustomEvent("layer:request-dismiss", { detail })

    expect(event.detail).toBe(detail)
  })
})
