import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { ItemProps, ScrollPickerProps } from "./scroll-picker.types"

export const props = createProps<ScrollPickerProps>()([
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
  "name",
  "onValueChange",
  "readOnly",
  "value",
  "visibleCount",
])
export const splitProps = createSplitProps<Partial<ScrollPickerProps>>(props)

export const itemProps = createProps<ItemProps>()(["item"])
export const splitItemProps = createSplitProps<ItemProps>(itemProps)
