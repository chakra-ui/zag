import type { Color } from "@zag-js/color-utils"

/** Whether `value` is `color` after the picker or its parent stored it, which can round it to RGB */
export function isStoredAs(color: Color, value: Color): boolean {
  const format = value.getFormat()
  return color.toFormat(format).isEqual(value) || color.toFormat("rgba").toFormat(format).isEqual(value)
}
