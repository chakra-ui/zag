import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { ItemProps, TagsInputProps } from "./tags-input.types"

export const props = createProps<TagsInputProps>()([
  "addOnPaste",
  "allowDuplicates",
  "allowOverflow",
  "autoFocus",
  "blurBehavior",
  "delimiter",
  "dir",
  "disabled",
  "editable",
  "field",
  "form",
  "getRootNode",
  "id",
  "ids",
  "inputValue",
  "invalid",
  "max",
  "maxLength",
  "name",
  "onHighlightChange",
  "onInputValueChange",
  "onInteractOutside",
  "onValueChange",
  "onValueInvalid",
  "placeholder",
  "required",
  "readOnly",
  "normalizeValue",
  "translations",
  "validate",
  "value",
  "defaultValue",
  "defaultInputValue",
])

export const splitProps = createSplitProps<Partial<TagsInputProps>>(props)

export const itemProps = createProps<ItemProps>()(["index", "disabled", "value"])

export const splitItemProps = createSplitProps<ItemProps>(itemProps)
