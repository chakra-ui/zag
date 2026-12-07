import { describe, expect, test } from "vitest"
import {
  fromDisplayP3Hsb,
  getColorName,
  isInSrgbGamut,
  parseColor,
  prefixHex,
  toDisplayP3Hsb,
  withHueOf,
  withSaturationOf,
} from "../../src/color"

describe("color / hue", () => {
  test("an RGB gray converts to OKLCH with no hue noise", () => {
    const gray = parseColor("#808080").toFormat("oklch")
    expect(gray.getChannelValue("chroma")).toBe(0)
    expect(gray.getChannelValue("hue")).toBe(0)
  })

  test("a gray takes the hue of the color it came from", () => {
    const blue = parseColor("hsl(220, 80%, 50%)")
    const gray = parseColor("#808080").toFormat("hsla")
    expect(withHueOf(gray, blue).getChannelValue("hue")).toBe(220)
  })

  test("a gray keeps its hue across HSB and OKLCH", () => {
    const gray = parseColor("oklch(0.6 0 250)").toFormat("hsba")
    const vividBlue = parseColor("oklch(0.6 0.15 250)").toFormat("hsba")
    const hue = withHueOf(gray, parseColor("oklch(0.6 0 250)")).getChannelValue("hue")
    // Measured on a vivid color, so within a degree or two of the same hue at another lightness
    expect(Math.abs(hue - vividBlue.getChannelValue("hue"))).toBeLessThan(2)
  })

  test("a color with its own hue is left alone", () => {
    const red = parseColor("hsl(0, 80%, 50%)")
    const blue = parseColor("hsl(220, 80%, 50%)")
    expect(withHueOf(red, blue).getChannelValue("hue")).toBe(0)
  })

  test("black keeps the saturation it came from", () => {
    const black = parseColor("#000000").toFormat("hsba")
    const source = parseColor("hsb(120, 60%, 40%)")
    expect(withSaturationOf(black, source).getChannelValue("saturation")).toBe(60)
  })
})

describe("color / display p3 hsb", () => {
  test("the top corner of a P3 plane is outside sRGB", () => {
    const corner = fromDisplayP3Hsb(parseColor("hsb(120, 100%, 100%)"), "oklch")
    expect(isInSrgbGamut(corner)).toBe(false)
  })

  test("a color round-trips through P3 HSB", () => {
    const color = parseColor("oklch(0.7 0.25 150)")
    const back = fromDisplayP3Hsb(toDisplayP3Hsb(color), "oklch")
    expect(back.getChannelValue("lightness")).toBeCloseTo(0.7, 3)
    expect(back.getChannelValue("chroma")).toBeCloseTo(0.25, 3)
    expect(back.getChannelValue("hue")).toBeCloseTo(150, 1)
  })
})

describe("color / name", () => {
  test("names a vivid color by lightness, chroma and hue", () => {
    expect(getColorName(parseColor("oklch(0.45 0.2 264)"))).toBe("dark vibrant blue")
  })

  test("names grays, black and white", () => {
    expect(getColorName(parseColor("#ffffff"))).toBe("white")
    expect(getColorName(parseColor("#000000"))).toBe("black")
    expect(getColorName(parseColor("#bbbbbb"))).toBe("light gray")
  })

  test("calls a dark orange brown", () => {
    expect(getColorName(parseColor("oklch(0.5 0.1 55)"))).toBe("dark brown")
  })

  test("adds transparency", () => {
    expect(getColorName(parseColor("rgba(255, 0, 0, 0.5)"))).toBe("vibrant red, 50% transparent")
  })
})

describe("color / hex", () => {
  test("adds the # to typed hex digits", () => {
    expect(prefixHex("ff0000")).toBe("#ff0000")
    expect(prefixHex("#fff")).toBe("#fff")
    expect(prefixHex("red")).toBe("red")
    expect(prefixHex("fffff")).toBe("fffff")
  })
})
