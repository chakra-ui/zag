// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import { connect } from "../src/angle-slider.connect"
import { machine } from "../src/angle-slider.machine"

function render(props: Record<string, any>) {
  return startMachine({ machine, connect, props: { id: "angle-slider", defaultValue: 90, ...props } }).api()
}

describe("@zag-js/angle-slider invalid prop", () => {
  test("marks the value text and markers as invalid", () => {
    const api = render({ invalid: true })

    expect(api.getValueTextProps()).toHaveProperty("data-invalid", "")
    for (const value of [0, 90, 180]) {
      expect(api.getMarkerState({ value }).invalid).toBe(true)
      expect(api.getMarkerProps({ value })).toHaveProperty("data-invalid", "")
    }
  })

  test("omits data-invalid on the value text and markers by default", () => {
    const api = render({})

    expect(api.getValueTextProps()).not.toHaveProperty("data-invalid")
    for (const value of [0, 90, 180]) {
      expect(api.getMarkerState({ value }).invalid).toBe(false)
      expect(api.getMarkerProps({ value })).not.toHaveProperty("data-invalid")
    }
  })
})
