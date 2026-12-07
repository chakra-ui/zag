import { getColorName } from "@zag-js/utils/color"
import type { ExtendedColorChannel, IntlTranslations } from "./color-picker.types"

const channelLabels: Record<ExtendedColorChannel, string> = {
  hue: "Hue",
  saturation: "Saturation",
  brightness: "Brightness",
  lightness: "Lightness",
  red: "Red",
  green: "Green",
  blue: "Blue",
  a: "A",
  b: "B",
  chroma: "Chroma",
  alpha: "Alpha",
  hex: "Hex",
  css: "CSS color",
}

export const defaultTranslations: Required<IntlTranslations> = {
  triggerLabel: (valueAsString) => `select color. current color is ${valueAsString}`,
  channelLabel: (channel) => channelLabels[channel],
  areaThumbLabel: ({ xLabel, yLabel }) => `${xLabel} and ${yLabel}`,
  areaThumbRoleDescription: "2d slider",
  eyeDropperTriggerLabel: "Pick a color from the screen",
  swatchTriggerLabel: (valueAsString) => `select ${valueAsString} as the color`,
  formatTriggerLabel: (nextFormat) => `change color format to ${nextFormat}`,
  formatSelectLabel: "change color format",
  colorName: getColorName,
}
