import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { PopoverProps } from "./popover.types"

export const props = createProps<PopoverProps>()([
  "defaultOpen",
  "defaultTriggerValue",
  "dir",
  "getRootNode",
  "id",
  "ids",
  "finalFocusEl",
  "initialFocusEl",
  "modal",
  "dismissable",
  "onOpenChange",
  "onTriggerValueChange",
  "open",
  "parentId",
  "persistentElements",
  "positioning",
  "translations",
  "triggerValue",
])

export const splitProps = createSplitProps<Partial<PopoverProps>>(props)
