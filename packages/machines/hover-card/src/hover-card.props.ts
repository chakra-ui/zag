import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { HoverCardProps } from "./hover-card.types"

export const props = createProps<HoverCardProps>()([
  "closeDelay",
  "defaultOpen",
  "defaultTriggerValue",
  "dir",
  "dismissable",
  "disabled",
  "getRootNode",
  "id",
  "ids",
  "onOpenChange",
  "onTriggerValueChange",
  "open",
  "openDelay",
  "positioning",
  "triggerValue",
])

export const splitProps = createSplitProps<Partial<HoverCardProps>>(props)
