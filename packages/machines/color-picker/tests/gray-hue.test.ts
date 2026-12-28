// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { connect } from "../src/color-picker.connect"
import { machine } from "../src/color-picker.machine"
import { parse } from "../src/color-picker.parse"
import type { ValueChangeDetails } from "../src/color-picker.types"

let service: VanillaMachine<any>

const api = () => connect(service.service, normalizeProps)
const hueOf = ({ value }: ValueChangeDetails) => value.toFormat("hsba").getChannelValue("hue")
const flush = () => new Promise((resolve) => setTimeout(resolve, 30))

function start(props: Record<string, any>) {
  const onValueChange = vi.fn((_: ValueChangeDetails) => {})
  const onValueChangeEnd = vi.fn((_: ValueChangeDetails) => {})
  service = new VanillaMachine(machine as any, { id: "c", inline: true, onValueChange, onValueChangeEnd, ...props })
  service.start()
  return { onValueChange, onValueChangeEnd }
}

async function stepHue(step: number) {
  service.send({ type: "CHANNEL_SLIDER.ARROW_RIGHT", channel: "hue", format: "hsba", step })
  await flush()
}

/** Presses the hue slider at `hue`, on a track as wide as its range */
async function pressHue(hue: number) {
  const track = document.body.appendChild(document.createElement("div"))
  spreadProps(track, api().getChannelSliderTrackProps({ channel: "hue" }))
  track.getBoundingClientRect = () => new DOMRect(0, 0, 360, 10)
  Object.defineProperties(track, { offsetWidth: { value: 360 }, offsetHeight: { value: 10 } })
  service.send({
    type: "CHANNEL_SLIDER.POINTER_DOWN",
    id: "hue",
    channel: "hue",
    format: "hsba",
    point: { x: hue, y: 5 },
    orientation: "horizontal",
  })
  await flush()
  service.send({ type: "CHANNEL_SLIDER.POINTER_UP" })
  await flush()
}

afterEach(() => {
  service.stop()
  document.body.replaceChildren()
})

describe("color-picker / hue of a color without one", () => {
  test("stepping the hue of a gray notifies with the hue", async () => {
    const { onValueChange } = start({ defaultValue: parse("rgba(128, 128, 128, 1)") })
    await stepHue(120)
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(hueOf(onValueChange.mock.calls[0][0])).toBe(120)
    expect(onValueChange.mock.calls[0][0].valueAsString).toBe("rgba(128, 128, 128, 1)")
  })

  test("stepping the hue of black notifies with the hue", async () => {
    const { onValueChange } = start({ defaultValue: parse("rgba(0, 0, 0, 1)") })
    await stepHue(120)
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(hueOf(onValueChange.mock.calls[0][0])).toBe(120)
  })

  test("pressing the hue slider of a gray notifies with the hue, and when done", async () => {
    const { onValueChange, onValueChangeEnd } = start({ defaultValue: parse("rgba(128, 128, 128, 1)") })
    await pressHue(120)
    expect(hueOf(onValueChange.mock.lastCall![0])).toBe(120)
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(hueOf(onValueChangeEnd.mock.calls[0][0])).toBe(120)
  })

  test("setChannelValue notifies with the hue of a gray", async () => {
    const { onValueChange } = start({ defaultValue: parse("rgba(128, 128, 128, 1)") })
    api().setChannelValue("hue", 120)
    await flush()
    expect(hueOf(onValueChange.mock.lastCall![0])).toBe(120)
  })

  test("a parent that stores the value as text keeps the hue between steps", async () => {
    const hues: number[] = []
    start({
      value: parse("rgba(128, 128, 128, 1)"),
      onValueChange(details: ValueChangeDetails) {
        hues.push(hueOf(details))
        service.updateProps({ value: parse(details.valueAsString) })
      },
    })
    await stepHue(120)
    await stepHue(10)
    expect(hues).toEqual([120, 130])
    expect(api().getChannelValue("hue")).toBe("130")
  })

  test("a color set in another format is kept in the picker's format", async () => {
    const { onValueChange } = start({ defaultValue: parse("hsla(0, 100%, 50%, 1)") })
    api().setValue("#336699")
    await flush()
    expect(onValueChange.mock.lastCall![0].value.getFormat()).toBe("hsla")
  })
})
