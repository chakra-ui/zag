import { expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect, machine, type Props } from "../src"

test.each([
  {
    origin: "start",
    value: [70],
    fill: ["0%", "30%"],
    markers: [0, 60, 70, 80],
    states: ["under-value", "under-value", "at-value", "over-value"],
  },
  {
    origin: "center",
    value: [70],
    fill: ["50%", "30%"],
    markers: [40, 50, 60, 70, 80],
    states: ["over-value", "under-value", "under-value", "at-value", "over-value"],
  },
  {
    origin: "center",
    value: [30],
    fill: ["30%", "50%"],
    markers: [20, 30, 40, 50, 60],
    states: ["over-value", "at-value", "under-value", "under-value", "over-value"],
  },
  {
    origin: "center",
    value: [50],
    fill: ["50%", "50%"],
    markers: [40, 50, 60],
    states: ["over-value", "at-value", "over-value"],
  },
  {
    origin: "end",
    value: [70],
    fill: ["70%", "0%"],
    markers: [60, 70, 80, 100],
    states: ["over-value", "at-value", "under-value", "under-value"],
  },
  {
    origin: "end",
    value: [30, 70],
    fill: ["30%", "30%"],
    markers: [20, 30, 50, 70, 80],
    states: ["under-value", "at-value", "at-value", "at-value", "over-value"],
  },
] satisfies { origin: Props["origin"]; value: number[]; fill: string[]; markers: number[]; states: string[] }[])(
  "reports markers for origin $origin at $value",
  ({ origin, value, fill, markers, states }) => {
    const slider = new VanillaMachine(machine, { id: "slider", defaultValue: value, origin })
    const api = connect(slider.service, normalizeProps)

    const style = api.getRootProps().style
    expect([style?.["--slider-range-start"], style?.["--slider-range-end"]]).toEqual(fill)
    expect(markers.map((value) => api.getMarkerProps({ value })["data-state"])).toEqual(states)
  },
)
