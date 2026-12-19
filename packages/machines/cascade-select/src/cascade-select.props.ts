import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { CascadeSelectProps } from "./cascade-select.types"

export const props = createProps<CascadeSelectProps>()([
  "allowParentSelection",
  "closeOnSelect",
  "collection",
  "defaultOpen",
  "defaultValue",
  "defaultHighlightedValue",
  "dir",
  "dismissable",
  "disabled",
  "field",
  "formatValue",
  "form",
  "getRootNode",
  "highlightedValue",
  "highlightTrigger",
  "id",
  "ids",
  "invalid",
  "loopFocus",
  "virtualFocus",
  "modal",
  "multiple",
  "name",
  "onHighlightChange",
  "onOpenChange",
  "onValueChange",
  "open",
  "positioning",
  "initialFocusEl",
  "finalFocusEl",
  "readOnly",
  "required",
  "scrollToIndexFn",
  "value",
])

export const splitProps = createSplitProps<Partial<CascadeSelectProps>>(props)
