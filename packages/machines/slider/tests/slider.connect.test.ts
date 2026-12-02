import { describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect, machine, type Props } from "../src"

function setup(value: number[], origin: Props["origin"]) {
  const slider = new VanillaMachine(machine, { id: "slider", defaultValue: value, origin })
  const api = connect(slider.service, normalizeProps)
  const style = api.getRootProps().style
  return {
    fill: [style?.["--slider-range-start"], style?.["--slider-range-end"]],
    getStates: (markers: number[]) => markers.map((value) => api.getMarkerProps({ value })["data-state"]),
    getInRange: (markers: number[]) => markers.map((value) => api.getMarkerProps({ value })["data-in-range"] === ""),
  }
}

describe("@zag-js/slider markers", () => {
  test("start origin fills from the minimum to the thumb", () => {
    const { fill, getStates, getInRange } = setup([70], "start")
    const markers = [0, 60, 70, 80]
    expect(fill).toEqual(["0%", "30%"])
    expect(getStates(markers)).toEqual(["under-value", "under-value", "at-value", "over-value"])
    expect(getInRange(markers)).toEqual([true, true, true, false])
  })

  test("center origin fills from the middle up to a thumb above it", () => {
    const { fill, getStates, getInRange } = setup([70], "center")
    const markers = [40, 50, 60, 70, 80]
    expect(fill).toEqual(["50%", "30%"])
    expect(getStates(markers)).toEqual(["under-value", "under-value", "under-value", "at-value", "over-value"])
    expect(getInRange(markers)).toEqual([false, true, true, true, false])
  })

  test("center origin fills from a thumb below the middle up to it", () => {
    const { fill, getStates, getInRange } = setup([30], "center")
    const markers = [20, 30, 40, 50, 60]
    expect(fill).toEqual(["30%", "50%"])
    expect(getStates(markers)).toEqual(["under-value", "at-value", "over-value", "over-value", "over-value"])
    expect(getInRange(markers)).toEqual([false, true, true, true, false])
  })

  test("end origin fills from the thumb to the maximum", () => {
    const { fill, getStates, getInRange } = setup([70], "end")
    const markers = [60, 70, 80, 100]
    expect(fill).toEqual(["70%", "0%"])
    expect(getStates(markers)).toEqual(["under-value", "at-value", "over-value", "over-value"])
    expect(getInRange(markers)).toEqual([false, true, true, true])
  })

  test("range slider fills between its thumbs", () => {
    const { fill, getStates, getInRange } = setup([30, 70], "start")
    const markers = [20, 30, 50, 70, 80]
    expect(fill).toEqual(["30%", "30%"])
    expect(getStates(markers)).toEqual(["under-value", "at-value", "at-value", "at-value", "over-value"])
    expect(getInRange(markers)).toEqual([false, true, true, true, false])
  })
})
