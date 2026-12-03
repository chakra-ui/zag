import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { ItemProps, WheelPickerProps } from "./wheel-picker.types"

export const props = createProps<WheelPickerProps>()([
  "aria-label",
  "aria-labelledby",
  "collection",
  "defaultValue",
  "dir",
  "disabled",
  "form",
  "getRootNode",
  "id",
  "ids",
  "invalid",
  "itemHeight",
  "loop",
  "name",
  "onValueChange",
  "readOnly",
  "value",
  "visibleCount",
])
export const splitProps = createSplitProps<Partial<WheelPickerProps>>(props)

export const itemProps = createProps<ItemProps>()(["index", "item"])
export const splitItemProps = createSplitProps<ItemProps>(itemProps)
