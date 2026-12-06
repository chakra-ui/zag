import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { NumberFlowProps } from "./number-flow.types"

export const props = createProps<NumberFlowProps>()([
  "aria-live",
  "dir",
  "formatOptions",
  "getRootNode",
  "id",
  "ids",
  "locale",
  "onSpinEnd",
  "onSpinStart",
  "prefix",
  "spinMode",
  "spinTiming",
  "suffix",
  "transformTiming",
  "value",
])

export const splitProps = createSplitProps<Partial<NumberFlowProps>>(props)
