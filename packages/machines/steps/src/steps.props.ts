import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { ItemProps, StepsProps } from "./steps.types"

export const props = createProps<StepsProps>()([
  "defaultValue",
  "dir",
  "getRootNode",
  "id",
  "ids",
  "items",
  "linear",
  "onComplete",
  "onNavigationBlocked",
  "onValueChange",
  "orientation",
  "translations",
  "value",
])

export const splitProps = createSplitProps<Partial<StepsProps>>(props)

export const itemProps = createProps<ItemProps>()(["value"])

export const splitItemProps = createSplitProps<ItemProps>(itemProps)
