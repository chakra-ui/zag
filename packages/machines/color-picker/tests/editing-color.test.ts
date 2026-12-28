import { parseColor, type ColorFormat } from "@zag-js/color-utils"
import { describe, expect, test } from "vitest"
import { connect } from "../src/color-picker.connect"
import type { ColorPickerService } from "../src/color-picker.types"
import { isStoredAs } from "../src/utils/is-stored-as"

const normalize = {
  element: (props: any) => props,
  button: (props: any) => props,
  input: (props: any) => props,
  select: (props: any) => props,
} as any

function setup(options: { color: string; format: ColorFormat }) {
  const value = parseColor(options.color).toFormat(options.format)
  const sent: any[] = []
  const service = {
    scope: { id: "test", ids: {} },
    context: {
      get(key: string) {
        if (key === "value") return value
        if (key === "format") return options.format
        return undefined
      },
    },
    prop: () => undefined,
    computed(key: string) {
      if (key === "editingColor") return value
      if (key === "areaValue") return value.toFormat(options.format === "hsla" ? "hsla" : "hsba")
      return undefined
    },
    state: { hasTag: () => false },
    send: (event: any) => sent.push(event),
  } as unknown as ColorPickerService
  return { api: connect(service, normalize), sent }
}

describe("color-picker / editing color", () => {
  test("matches the value it was stored as", () => {
    const color = parseColor("hsb(222, 56.41%, 15.29%)")
    expect(isStoredAs(color, color)).toBe(true)
    expect(isStoredAs(color, color.toFormat("rgba"))).toBe(true)
  })

  test("matches a value the parent stored as hex", () => {
    const color = parseColor("hsb(222, 56.41%, 15.29%)")
    const stored = parseColor(color.toString("hex"))
    expect(isStoredAs(color, stored)).toBe(true)
    expect(isStoredAs(color, stored.toFormat("hsla"))).toBe(true)
    expect(isStoredAs(color, stored.toFormat("hsba"))).toBe(true)
  })

  test("doesn't match a different color, alpha or gray hue", () => {
    const color = parseColor("hsb(222, 56.41%, 15.29%)")
    expect(isStoredAs(color, parseColor("#336699"))).toBe(false)
    expect(isStoredAs(color, color.withChannelValue("alpha", 0.5))).toBe(false)
    expect(isStoredAs(parseColor("hsl(200, 0%, 50%)"), parseColor("hsl(90, 0%, 50%)"))).toBe(false)
  })

  test("reads channel text for channels outside an rgba format", () => {
    const { api } = setup({ color: "#336699", format: "rgba" })
    expect(api.getChannelValueText("hue", "en-US")).toBe("210°")
    expect(api.getChannelValueText("saturation", "en-US")).toBe("67%")
    expect(api.getChannelValueText("lightness", "en-US")).toBe("40%")
    expect(api.getChannelValueText("red", "en-US")).toBe("51")
  })

  test("reads channel text for channels outside an hsla format", () => {
    const { api } = setup({ color: "#336699", format: "hsla" })
    expect(api.getChannelValueText("saturation", "en-US")).toBe("50%")
    expect(api.getChannelValueText("brightness", "en-US")).toBe("60%")
    expect(api.getChannelValueText("red", "en-US")).toBe("51")
  })

  test("sets a channel outside the format", () => {
    const { api, sent } = setup({ color: "#ff0000", format: "rgba" })
    api.setChannelValue("hue", 120)
    expect(sent[0].value.toString("hex")).toBe("#00FF00")
  })
})
