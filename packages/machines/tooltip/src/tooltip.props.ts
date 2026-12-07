import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { TooltipProps } from "./tooltip.types"

export const props = createProps<TooltipProps>()([
  "closeDelay",
  "closeOnClick",
  "defaultOpen",
  "defaultTriggerValue",
  "dir",
  "disabled",
  "getRootNode",
  "id",
  "ids",
  "interactive",
  "onOpenChange",
  "onTriggerValueChange",
  "open",
  "openDelay",
  "positioning",
  "triggerValue",
])

export const splitProps = createSplitProps<Partial<TooltipProps>>(props)
