// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, describe, expect, test, vi } from "vitest"
import { connect } from "../src/color-picker.connect"
import { machine } from "../src/color-picker.machine"
import { parse } from "../src/color-picker.parse"
import type { ColorPickerProps, ValueChangeDetails } from "../src/color-picker.types"

const BLUE = "#0000FF"

interface RenderOptions extends Partial<ColorPickerProps> {
  swatch?: string
  /** Render inside a disabled fieldset */
  fieldset?: boolean
}

function render(options: RenderOptions = {}) {
  const { swatch = BLUE, fieldset, ...props } = options
  const onValueChange = vi.fn((_: ValueChangeDetails) => {})
  const onValueChangeEnd = vi.fn((_: ValueChangeDetails) => {})
  const picker = mountMachine({
    machine,
    connect,
    props: { id: "c", inline: true, onValueChange, onValueChangeEnd, ...props },
    render(bind) {
      const root = document.createElement(fieldset ? "fieldset" : "div")
      if (root instanceof HTMLFieldSetElement) root.disabled = true

      const picker = root.appendChild(document.createElement("div"))
      const label = picker.appendChild(document.createElement("label"))
      const control = picker.appendChild(document.createElement("div"))
      const trigger = control.appendChild(document.createElement("button"))
      const hexInput = document.createElement("input")
      const cssInput = picker.appendChild(document.createElement("input"))
      const hueThumb = picker.appendChild(document.createElement("div"))
      const swatchTrigger = picker.appendChild(document.createElement("button"))
      const formatTrigger = picker.appendChild(document.createElement("button"))
      const eyeDropper = picker.appendChild(document.createElement("button"))
      const hiddenInput = picker.appendChild(document.createElement("input"))

      bind(picker, (api) => api.getRootProps())
      bind(label, (api) => api.getLabelProps())
      bind(control, (api) => api.getControlProps())
      bind(trigger, (api) => api.getTriggerProps())
      bind(hexInput, (api) => api.getChannelInputProps({ channel: "hex" }))
      bind(cssInput, (api) => api.getChannelInputProps({ channel: "css" }))
      bind(hueThumb, (api) => api.getChannelSliderThumbProps({ channel: "hue" }))
      bind(swatchTrigger, (api) => api.getSwatchTriggerProps({ value: swatch }))
      bind(formatTrigger, (api) => api.getFormatTriggerProps())
      bind(eyeDropper, (api) => api.getEyeDropperTriggerProps())
      bind(hiddenInput, (api) => api.getHiddenInputProps())
      return { root, label, control, trigger, hexInput, cssInput, hueThumb, swatchTrigger, formatTrigger, eyeDropper }
    },
  })
  return { ...picker, onValueChange, onValueChangeEnd }
}

function press(el: HTMLElement, key: string) {
  el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
}

function commit(input: HTMLInputElement, text: string) {
  input.value = text
  press(input, "Enter")
}

describe("color-picker / onValueChangeEnd while controlled", () => {
  test("reports the picked swatch", async () => {
    const { act, swatchTrigger, onValueChangeEnd } = render({ value: parse("#ff0000") })

    await act(() => swatchTrigger.click())
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
    expect(onValueChangeEnd.mock.calls[0][0].valueAsString).toBe("rgba(0, 0, 255, 1)")
  })

  test("reports the color the key asked for", async () => {
    const { act, hueThumb, onValueChange, onValueChangeEnd } = render({ value: parse("hsl(100, 100%, 50%)") })

    await act(() => press(hueThumb, "ArrowRight"))
    expect(onValueChange.mock.calls[0][0].valueAsString).toBe("hsla(101, 100%, 50%, 1)")
    expect(onValueChangeEnd.mock.calls[0][0].valueAsString).toBe("hsla(101, 100%, 50%, 1)")
  })

  test("doesn't report an earlier refused color when a key changes nothing", async () => {
    const { act, api, hueThumb, onValueChangeEnd } = render({ value: parse("hsl(0, 100%, 50%)") })

    await act(() => api().setValue("#00ff00"))
    await act(() => press(hueThumb, "Home"))
    expect(onValueChangeEnd.mock.lastCall![0].valueAsString).toBe("hsla(0, 100%, 50%, 1)")
  })
})

describe("color-picker / drag", () => {
  test("ends, and commits once, when it turns read-only", async () => {
    const { act, api, send, setProps, onValueChangeEnd } = render({ defaultValue: parse("#ff0000") })

    await send({ type: "POINTER_DOWN", id: "hue", channel: "hue", point: { x: 0, y: 0 }, src: "channel-drag" })
    expect(api().dragging).toBe(true)

    await setProps({ readOnly: true })
    await act(() => {})
    expect(api().dragging).toBe(false)
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1)
  })
})

describe("color-picker / typed colors", () => {
  test("a css color sets its own alpha", async () => {
    const { act, api, cssInput } = render({ defaultValue: parse("#ff0000") })

    await act(() => commit(cssInput, "rgba(0, 0, 255, 0.5)"))
    expect(api().valueAsString).toBe("rgba(0, 0, 255, 0.5)")
  })

  test("ignores spaces around a pasted color", async () => {
    const { act, api, cssInput } = render({ defaultValue: parse("#ff0000") })

    await act(() => commit(cssInput, "  #0000ff "))
    expect(api().valueAsString).toBe("rgba(0, 0, 255, 1)")
  })
})

describe("color-picker / swatch outside the gamut", () => {
  test("is checked once picked, though the value is brought inside", async () => {
    const swatch = "oklch(0.85 0.35 145)"
    const { act, api, swatchTrigger } = render({
      defaultValue: parse("oklch(0.5 0.1 20)"),
      gamut: "srgb",
      swatch,
    })

    await act(() => swatchTrigger.click())
    expect(api().isInSrgbGamut).toBe(true)
    expect(swatchTrigger.getAttribute("data-state")).toBe("checked")
  })
})

describe("color-picker / disabled", () => {
  test("a disabled fieldset blocks the slider keys", async () => {
    const { act, hueThumb, onValueChange, setProps } = render({
      defaultValue: parse("hsl(100, 100%, 50%)"),
      fieldset: true,
    })
    // The fieldset is detected once it mounts
    await setProps({})

    await act(() => press(hueThumb, "ArrowRight"))
    expect(hueThumb.getAttribute("aria-disabled")).toBe("true")
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test("the format trigger is disabled too", async () => {
    const { act, api, formatTrigger } = render({ defaultValue: parse("#ff0000"), disabled: true })

    await act(() => formatTrigger.click())
    expect(formatTrigger.disabled).toBe(true)
    expect(api().format).toBe("rgba")
  })
})

describe("color-picker / eye dropper", () => {
  let pick: (result: { sRGBHex: string }) => void

  class EyeDropperMock {
    open() {
      return new Promise((resolve) => (pick = resolve))
    }
  }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test("sets the picked color", async () => {
    vi.stubGlobal("EyeDropper", EyeDropperMock)
    const { act, api, eyeDropper, onValueChangeEnd, setProps } = render({ defaultValue: parse("#ff0000") })
    // Support is detected once it mounts
    await setProps({})

    await act(() => eyeDropper.click())
    await act(() => pick({ sRGBHex: "#0000ff" }))
    expect(api().valueAsString).toBe("rgba(0, 0, 255, 1)")
    expect(onValueChangeEnd.mock.calls[0][0].reason).toBe("eyedropper")
  })

  test("ignores a color picked after it turned read-only", async () => {
    vi.stubGlobal("EyeDropper", EyeDropperMock)
    const { act, api, eyeDropper, setProps } = render({ defaultValue: parse("#ff0000") })
    await setProps({})

    await act(() => eyeDropper.click())
    await setProps({ readOnly: true })
    await act(() => pick({ sRGBHex: "#0000ff" }))
    expect(api().valueAsString).toBe("rgba(255, 0, 0, 1)")
  })
})

describe("color-picker / label", () => {
  test("focuses the trigger when the control has no hex input", async () => {
    const { act, label, trigger } = render({ inline: false })

    await act(() => label.click())
    expect(document.activeElement).toBe(trigger)
  })

  test("focuses the hex input when there is one", async () => {
    const { act, control, hexInput, label } = render({ inline: false })
    control.append(hexInput)

    await act(() => label.click())
    expect(document.activeElement).toBe(hexInput)
  })
})
