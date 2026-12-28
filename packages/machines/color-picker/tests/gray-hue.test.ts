// @vitest-environment jsdom

import { describe, expect, onTestFinished, test, vi } from "vitest"
import { startMachine } from "@zag-js/testing/machine"
import { normalizeProps, spreadProps } from "@zag-js/vanilla"
import { connect } from "../src/color-picker.connect"
import { machine } from "../src/color-picker.machine"
import { parse } from "../src/color-picker.parse"
import type { ColorPickerProps, ValueChangeDetails } from "../src/color-picker.types"

const hueOf = ({ value }: ValueChangeDetails) => value.toFormat("hsba").getChannelValue("hue")

function start(props: Partial<ColorPickerProps>) {
  const onValueChange = vi.fn((_: ValueChangeDetails) => {})
  const onValueChangeEnd = vi.fn((_: ValueChangeDetails) => {})
  const picker = startMachine({
    machine,
    connect,
    props: { id: "c", inline: true, onValueChange, onValueChangeEnd, ...props },
  })
  return { ...picker, onValueChange, onValueChangeEnd }
}

type Picker = Pick<ReturnType<typeof start>, "send" | "service">

const stepHue = ({ send }: Picker, step: number) =>
  send({ type: "CHANNEL.STEP", channel: "hue", format: "hsba", step, src: "keyboard" })

/** Presses the hue slider at `hue`, on a track as wide as its range */
async function pressHue({ send, service }: Picker, hue: number) {
  const track = document.body.appendChild(document.createElement("div"))
  onTestFinished(() => track.remove())
  spreadProps(track, connect(service.service, normalizeProps).getChannelSliderTrackProps({ channel: "hue" }))
  track.getBoundingClientRect = () => new DOMRect(0, 0, 360, 10)
  Object.defineProperties(track, { offsetWidth: { value: 360 }, offsetHeight: { value: 10 } })
  await send({
    type: "POINTER_DOWN",
    id: "hue",
    channel: "hue",
    format: "hsba",
    point: { x: hue, y: 5 },
    orientation: "horizontal",
    src: "channel-drag",
  })
  await send({ type: "POINTER_UP", src: "channel-drag" })
}

describe("color-picker / hue of a color without one", () => {
  test("stepping the hue of a gray notifies with the hue", async () => {
    const picker = start({ defaultValue: parse("rgba(128, 128, 128, 1)") })
    await stepHue(picker, 120)
    expect(picker.onValueChange).toHaveBeenCalledTimes(1)
    expect(hueOf(picker.onValueChange.mock.calls[0][0])).toBe(120)
    expect(picker.onValueChange.mock.calls[0][0].valueAsString).toBe("rgba(128, 128, 128, 1)")
    expect(picker.onValueChange.mock.calls[0][0].reason).toBe("keyboard")
  })

  test("stepping the hue of black notifies with the hue", async () => {
    const picker = start({ defaultValue: parse("rgba(0, 0, 0, 1)") })
    await stepHue(picker, 120)
    expect(picker.onValueChange).toHaveBeenCalledTimes(1)
    expect(hueOf(picker.onValueChange.mock.calls[0][0])).toBe(120)
  })

  test("pressing the hue slider of a gray notifies with the hue, and when done", async () => {
    const picker = start({ defaultValue: parse("rgba(128, 128, 128, 1)") })
    await pressHue(picker, 120)
    expect(hueOf(picker.onValueChange.mock.lastCall![0])).toBe(120)
    expect(picker.onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(hueOf(picker.onValueChangeEnd.mock.calls[0][0])).toBe(120)
  })

  test("setChannelValue notifies with the hue of a gray", async () => {
    const picker = start({ defaultValue: parse("rgba(128, 128, 128, 1)") })
    await picker.act(() => picker.api().setChannelValue("hue", 120))
    expect(hueOf(picker.onValueChange.mock.lastCall![0])).toBe(120)
  })

  test("a parent that stores the value as text keeps the hue between steps", async () => {
    const hues: number[] = []
    const picker = start({
      value: parse("rgba(128, 128, 128, 1)"),
      onValueChange(details) {
        hues.push(hueOf(details))
        void picker.setProps({ value: parse(details.valueAsString) })
      },
    })
    await stepHue(picker, 120)
    await stepHue(picker, 10)
    expect(hues).toEqual([120, 130])
    expect(picker.api().getChannelValue("hue")).toBe("130")
  })

  test("a color set in another format is kept in the picker's format", async () => {
    const picker = start({ defaultValue: parse("hsla(0, 100%, 50%, 1)") })
    await picker.act(() => picker.api().setValue("#336699"))
    expect(picker.onValueChange.mock.lastCall![0].value.getFormat()).toBe("hsla")
  })
})
