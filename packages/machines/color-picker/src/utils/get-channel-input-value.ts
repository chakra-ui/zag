import { parseColor, type Color, type ColorChannel, type ColorChannelRange } from "@zag-js/color-utils"
import type { ColorFormat, ExtendedColorChannel } from "../color-picker.types"

export function getChannelRange(color: Color, channel: ExtendedColorChannel): ColorChannelRange | undefined {
  switch (channel) {
    case "hex":
      const minColor = parseColor("#000000")
      const maxColor = parseColor("#FFFFFF")
      return {
        minValue: minColor.toHexInt(),
        maxValue: maxColor.toHexInt(),
        pageSize: 10,
        step: 1,
      }

    case "css":
      return undefined

    case "hue":
    case "saturation":
    case "lightness":
      return color.toFormat("hsla").getChannelRange(channel)

    case "brightness":
      return color.toFormat("hsba").getChannelRange(channel)

    case "red":
    case "green":
    case "blue":
      return color.toFormat("rgba").getChannelRange(channel)

    default:
      return color.getChannelRange(channel)
  }
}

/** The area is drawn in HSL for HSL colors, and in HSB for every other format */
export function getAreaFormat(format: ColorFormat): ColorFormat {
  return format.startsWith("hsl") ? "hsla" : "hsba"
}

/** `color` in a format that has `channel` */
export function getChannelColor(color: Color, channel: ColorChannel): Color {
  if (channel in color) return color
  if (channel === "red" || channel === "green" || channel === "blue") return color.toFormat("rgba")
  return color.toFormat(channel === "lightness" ? "hsla" : "hsba")
}

interface EditableColorOptions {
  color: Color
  channel: ColorChannel
  format: ColorFormat
}

/** `color` as the sliders show `channel`: HSL and HSB both have a saturation, but not the same one */
export function getEditableColor(options: EditableColorOptions): Color {
  const { color, channel, format } = options
  if (channel === "alpha") return color

  const areaColor = color.toFormat(getAreaFormat(format))
  return getChannelColor(channel in areaColor ? areaColor : color, channel)
}

interface ChannelValueOptions {
  value: Color
  color: Color
  channel: ExtendedColorChannel | null | undefined
  format: ColorFormat
}

/** The text for `channel`: from `value` for hex and css, or else from `color`, the exact color being edited */
export function getChannelValue(options: ChannelValueOptions): string {
  const { value, color, channel, format } = options
  if (channel == null) return ""
  if (channel === "hex" || channel === "css") return value.toString(channel)
  return getEditableColor({ color, channel, format }).getChannelValue(channel).toString()
}
