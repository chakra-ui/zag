import { describe, expect, test } from "vitest"
import { machine } from "../src/slider.machine"

function getDefaultValue(props: Record<string, unknown>): number[] {
  return (machine.props as any)({ props: { id: "slider", ...props }, scope: {} }).defaultValue
}

describe("@zag-js/slider bounds", () => {
  test("clamps a value above max", () => {
    expect(getDefaultValue({ defaultValue: [90], max: 40 })).toEqual([40])
  })

  test("clamps a value below min", () => {
    expect(getDefaultValue({ defaultValue: [10], min: 60 })).toEqual([60])
  })

  test("brings both thumbs of a range into the bounds", () => {
    expect(getDefaultValue({ defaultValue: [70, 90], max: 40 })).toEqual([40, 40])
  })

  test("keeps the gap between thumbs when it fits", () => {
    expect(getDefaultValue({ defaultValue: [70, 90], max: 40, minStepsBetweenThumbs: 5 })).toEqual([35, 40])
  })
})
