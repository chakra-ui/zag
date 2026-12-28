import {
  fromDisplayP3Hsb,
  getChannelColor,
  getVividColor,
  isInSrgbGamut,
  parseColor,
  toDisplayP3Hsb,
  withHueOf,
  withSaturationOf,
  type Color,
  type ColorChannel,
  type ColorChannelRange,
} from "@zag-js/utils/color"
import { decimalsOf, toFixedNumber } from "@zag-js/utils/number"
import type { ColorFormat, ExtendedColorChannel } from "./color-picker.types"

/* -----------------------------------------------------------------------------
 * Area
 * -----------------------------------------------------------------------------*/

/** OKLCH and OKLab read the area as Display P3, so it reaches past sRGB */
export function isWideGamutFormat(format: ColorFormat) {
  return format === "oklch" || format === "oklab"
}

/** The area is drawn in HSL for HSL colors, and in HSB for every other format */
function getAreaFormat(format: ColorFormat): ColorFormat {
  return format.startsWith("hsl") ? "hsla" : "hsba"
}

function toAreaColor(value: Color, format: ColorFormat): Color {
  return isWideGamutFormat(format) ? toDisplayP3Hsb(value) : value.toFormat(getAreaFormat(format))
}

export function fromAreaColor(color: Color, format: ColorFormat): Color {
  return isWideGamutFormat(format) ? fromDisplayP3Hsb(color, format) : color.toFormat(format)
}

export const hasHue = (color: Color) => color.getChannels().includes("hue")

/** A color in `format` with the area color's hue */
export function getAreaHueColor(color: Color, format: ColorFormat): Color {
  return fromAreaColor(getVividColor(color), format)
}

/** The format an edited hue is kept in: RGB and OKLab can't hold one on a gray */
export function getHueFormat(format: ColorFormat): ColorFormat {
  if (format === "rgba") return "hsba"
  return format === "oklab" ? "oklch" : format
}

export interface AreaMemory {
  color: Color
  value: Color
}

/** The value as the area shows it, with what a gray loses restored from the last area color */
export function getAreaColor(value: Color, format: ColorFormat, previous: AreaMemory | null): Color {
  // Alpha always comes from the value, so changing it alone keeps the rest
  const remembered = previous?.color.withChannelValue("alpha", value.getChannelValue("alpha"))
  if (remembered && isAreaColorOf(remembered, value, format)) return remembered

  const color = toAreaColor(value, format)
  // A gray takes the value's hue only once it moves, so reaching zero chroma doesn't shift the area
  const hueMoved = hasHue(value) && !(previous && isSameHue(previous.value, value))
  const hueSource = hueMoved ? toAreaColor(getVividColor(value), format) : previous?.color
  const withHue = hueSource ? withHueOf(color, hueSource) : color
  return previous ? withSaturationOf(withHue, previous.color) : withHue
}

function isSameHue(a: Color, b: Color) {
  return a.getFormat() === b.getFormat() && a.getChannelValue("hue") === b.getChannelValue("hue")
}

function isAreaColorOf(color: Color, value: Color, format: ColorFormat) {
  if (color.getFormat() !== getAreaFormat(format)) return false
  const stored = fromAreaColor(color, format)
  return stored.isEqual(value) || isHexOf(stored, value)
}

/** Whether `value` is `color` after a parent stored it as hex; outside sRGB, hex is a different color */
function isHexOf(color: Color, value: Color) {
  if (!isInSrgbGamut(color)) return false
  const alpha = color.getChannelValue("alpha")
  return parseColor(color.toString("hex")).withChannelValue("alpha", alpha).toFormat(value.getFormat()).isEqual(value)
}

export interface SliderColorOptions {
  value: Color
  areaColor: Color
  format: ColorFormat
  sliderFormat: ColorFormat | undefined
}

/** The color a slider shows and edits, with the hue the area remembers when the slider has one */
export function getSliderColor(options: SliderColorOptions): Color {
  const { value, areaColor, format, sliderFormat } = options
  if (!sliderFormat) return areaColor

  const remembered = !areaColor.isEqual(toAreaColor(value, format))
  const color = remembered && sharesAreaHue(format, sliderFormat) ? areaColor : value
  return color.toFormat(sliderFormat)
}

/** Whether a color's hue and saturation carry over to the area: both HSL or HSB in sRGB */
export function sharesAreaHue(format: ColorFormat, colorFormat: ColorFormat) {
  return !isWideGamutFormat(format) && (colorFormat === "hsla" || colorFormat === "hsba")
}

/* -----------------------------------------------------------------------------
 * Channel inputs
 * -----------------------------------------------------------------------------*/

export interface EditableColorOptions {
  value: Color
  areaColor: Color
  format: ColorFormat
  channel: ColorChannel
}

/** The color to read or edit `channel` on: the area for the channels it shows, or else the value */
export function getEditableColor(options: EditableColorOptions): Color {
  const { value, areaColor, format, channel } = options
  if (channel === "alpha") return value

  const inValue = value.getChannels().includes(channel)
  const inArea = areaColor.getChannels().includes(channel)
  if (inArea && !(inValue && isWideGamutFormat(format))) return areaColor
  return getChannelColor(value, channel)
}

export interface ChannelValueOptions extends Omit<EditableColorOptions, "channel"> {
  channel: ExtendedColorChannel | null | undefined
}

/** The text a channel input shows, rounded to the channel's step */
export function getChannelValue(options: ChannelValueOptions): string {
  const { value: color, areaColor, format, channel } = options
  if (channel == null) return ""
  if (channel === "hex" || channel === "css") return color.toString(channel)
  const owner = getEditableColor({ value: color, areaColor, format, channel })
  const value = owner.getChannelValue(channel)
  const { step } = owner.getChannelRange(channel)
  return String(toFixedNumber(value, Math.min(4, decimalsOf(step))))
}

// #000000 to #FFFFFF as integers
const HEX_RANGE: ColorChannelRange = { minValue: 0, maxValue: 0xffffff, pageSize: 10, step: 1 }

export function getChannelRange(color: Color, channel: ExtendedColorChannel): ColorChannelRange | undefined {
  if (channel === "hex") return HEX_RANGE
  if (channel === "css") return undefined
  return getChannelColor(color, channel as ColorChannel).getChannelRange(channel)
}
