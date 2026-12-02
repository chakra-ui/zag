import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { DrawerProps } from "./drawer.types"

export const props = createProps<DrawerProps>()([
  "defaultTriggerValue",
  "id",
  "ids",
  "parentId",
  "persistentElements",
  "translations",
  "dir",
  "modal",
  "initialFocusEl",
  "finalFocusEl",
  "open",
  "defaultOpen",
  "getRootNode",
  "snapPoints",
  "swipeDirection",
  "snapToSequentialPoints",
  "swipeVelocityThreshold",
  "closeThreshold",
  "preventDragOnScroll",
  "dismissable",
  "onOpenChange",
  "onTriggerValueChange",
  "restoreFocus",
  "role",
  "defaultSnapPoint",
  "snapPoint",
  "onSnapPointChange",
  "stack",
  "triggerValue",
])

export const splitProps = createSplitProps<Partial<DrawerProps>>(props)
