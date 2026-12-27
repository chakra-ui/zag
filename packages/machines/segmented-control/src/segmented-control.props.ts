import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { ItemProps, SegmentedControlProps } from "./segmented-control.types"

export const props = createProps<SegmentedControlProps>()([
  "dir",
  "disabled",
  "field",
  "form",
  "getRootNode",
  "id",
  "ids",
  "invalid",
  "loopFocus",
  "name",
  "onValueChange",
  "orientation",
  "toolbar",
  "previewOnHover",
  "readOnly",
  "required",
  "value",
  "defaultValue",
])
export const splitProps = createSplitProps<Partial<SegmentedControlProps>>(props)

export const itemProps = createProps<ItemProps>()(["value", "disabled", "invalid"])
export const splitItemProps = createSplitProps<ItemProps>(itemProps)
