import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { ItemGroupLabelProps, ItemGroupProps, ItemProps, SelectProps } from "./select.types"

export const props = createProps<SelectProps>()([
  "alignItemWithTrigger",
  "autoComplete",
  "closeOnSelect",
  "collection",
  "defaultHighlightedValue",
  "defaultOpen",
  "defaultValue",
  "deselectable",
  "dir",
  "dismissable",
  "disabled",
  "field",
  "form",
  "getRootNode",
  "highlightedValue",
  "id",
  "ids",
  "initialFocusEl",
  "finalFocusEl",
  "invalid",
  "loopFocus",
  "highlightOnHover",
  "virtualFocus",
  "multiple",
  "maxSelected",
  "modal",
  "name",
  "onHighlightChange",
  "onOpenChange",
  "onSelect",
  "onValueChange",
  "open",
  "pageSize",
  "popupType",
  "positioning",
  "readOnly",
  "required",
  "scrollToIndexFn",
  "translations",
  "value",
])
export const splitProps = createSplitProps<Partial<SelectProps>>(props)

export const itemProps = createProps<ItemProps>()(["item", "persistFocus"])
export const splitItemProps = createSplitProps<ItemProps>(itemProps)

export const itemGroupProps = createProps<ItemGroupProps>()(["id"])
export const splitItemGroupProps = createSplitProps<ItemGroupProps>(itemGroupProps)

export const itemGroupLabelProps = createProps<ItemGroupLabelProps>()(["htmlFor"])
export const splitItemGroupLabelProps = createSplitProps<ItemGroupLabelProps>(itemGroupLabelProps)
