import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { ItemGroupLabelProps, ItemGroupProps, ItemProps, ComboboxProps } from "./combobox.types"

export const props = createProps<ComboboxProps>()([
  "allowCustomValue",
  "autoFocus",
  "autoHighlight",
  "closeOnSelect",
  "collection",
  "defaultHighlightedValue",
  "defaultInputValue",
  "defaultOpen",
  "defaultValue",
  "dir",
  "dismissable",
  "disabled",
  "field",
  "form",
  "getRootNode",
  "highlightedValue",
  "id",
  "inline",
  "ids",
  "inputValue",
  "invalid",
  "loading",
  "loopFocus",
  "highlightOnHover",
  "modal",
  "multiple",
  "maxSelected",
  "name",
  "navigate",
  "onHighlightChange",
  "onInputValueChange",
  "onCreate",
  "onOpenChange",
  "onSelect",
  "onValueChange",
  "open",
  "openOnChange",
  "openOnClick",
  "openOnKeyPress",
  "pageSize",
  "placeholder",
  "popupType",
  "positioning",
  "readOnly",
  "required",
  "scrollToIndexFn",
  "selectionBehavior",
  "translations",
  "value",
])
export const splitProps = createSplitProps<Partial<ComboboxProps>>(props)

export const itemGroupLabelProps = createProps<ItemGroupLabelProps>()(["htmlFor"])
export const splitItemGroupLabelProps = createSplitProps<ItemGroupLabelProps>(itemGroupLabelProps)

export const itemGroupProps = createProps<ItemGroupProps>()(["id"])
export const splitItemGroupProps = createSplitProps<ItemGroupProps>(itemGroupProps)

export const itemProps = createProps<ItemProps>()(["item", "persistFocus"])
export const splitItemProps = createSplitProps<ItemProps>(itemProps)
