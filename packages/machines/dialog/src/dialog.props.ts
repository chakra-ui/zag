import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { DialogProps } from "./dialog.types"

export const props = createProps<DialogProps>()([
  "parentId",
  "triggerValue",
  "aria-label",
  "defaultTriggerValue",
  "defaultOpen",
  "dir",
  "finalFocusEl",
  "getRootNode",
  "id",
  "ids",
  "initialFocusEl",
  "modal",
  "onTriggerValueChange",
  "dismissable",
  "onOpenChange",
  "open",
  "persistentElements",
  "restoreFocus",
  "role",
])

export const splitProps = createSplitProps<Partial<DialogProps>>(props)
