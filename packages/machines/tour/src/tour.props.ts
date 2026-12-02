import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { TourProps } from "./tour.types"

export const props = createProps<TourProps>()([
  "dir",
  "dismissable",
  "getRootNode",
  "id",
  "ids",
  "keyboardNavigation",
  "onStatusChange",
  "onStepChange",
  "onStepsChange",
  "preventInteraction",
  "scrollToTargetFn",
  "spotlightOffset",
  "spotlightRadius",
  "stepId",
  "steps",
  "targetTimeout",
  "translations",
])

export const splitProps = createSplitProps<Partial<TourProps>>(props)
