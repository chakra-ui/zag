import { describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect, machine } from "../src"

function getParts(invalid: boolean) {
  const slider = new VanillaMachine(machine, { id: "angle-slider", defaultValue: 90, invalid })
  const api = connect(slider.service, normalizeProps)
  return [
    api.getRootProps(),
    api.getLabelProps(),
    api.getControlProps(),
    api.getThumbProps(),
    api.getValueTextProps(),
    ...[0, 90, 180].map((value) => api.getMarkerProps({ value })),
  ]
}

describe("@zag-js/angle-slider invalid", () => {
  test("marks every part of an invalid slider", () => {
    expect(getParts(true).map((part) => part["data-invalid"])).toEqual(Array(8).fill(""))
  })

  test("leaves the parts of a valid slider unmarked", () => {
    expect(getParts(false).map((part) => part["data-invalid"])).toEqual(Array(8).fill(undefined))
  })
})
