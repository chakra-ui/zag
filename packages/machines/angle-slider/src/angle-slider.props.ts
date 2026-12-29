import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { AngleSliderProps } from "./angle-slider.types"

export const props = createProps<AngleSliderProps>()([
  "aria-label",
  "aria-labelledby",
  "dir",
  "disabled",
  "field",
  "getAriaValueText",
  "getRootNode",
  "id",
  "ids",
  "invalid",
  "name",
  "onValueChange",
  "onValueChangeEnd",
  "readOnly",
  "step",
  "value",
  "defaultValue",
])

export const splitProps = createSplitProps<Partial<AngleSliderProps>>(props)
