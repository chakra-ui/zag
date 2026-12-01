import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { ItemGroupLabelProps, ItemGroupProps, ItemProps, OptionItemProps, MenuProps } from "./menu.types"

export const props = createProps<MenuProps>()([
  "anchorPoint",
  "aria-label",
  "autoHighlight",
  "closeOnSelect",
  "collection",
  "pageSize",
  "parentId",
  "persistentElements",
  "popupType",
  "defaultHighlightedValue",
  "defaultOpen",
  "defaultTriggerValue",
  "dir",
  "finalFocusEl",
  "getRootNode",
  "highlightedValue",
  "id",
  "ids",
  "initialFocusEl",
  "loopFocus",
  "menubar",
  "modal",
  "navigate",
  "onEscapeKeyDown",
  "onFocusOutside",
  "onHighlightChange",
  "onInteractOutside",
  "onOpenChange",
  "onPointerDownOutside",
  "onRequestDismiss",
  "onSelect",
  "onTriggerValueChange",
  "open",
  "positioning",
  "scrollToIndexFn",
  "triggerValue",
  "typeahead",
])

export const splitProps = createSplitProps<Partial<MenuProps>>(props)

export const itemProps = createProps<ItemProps>()(["closeOnSelect", "disabled", "value", "valueText"])
export const splitItemProps = createSplitProps<ItemProps>(itemProps)

export const itemGroupLabelProps = createProps<ItemGroupLabelProps>()(["htmlFor"])
export const splitItemGroupLabelProps = createSplitProps<ItemGroupLabelProps>(itemGroupLabelProps)

export const itemGroupProps = createProps<ItemGroupProps>()(["id"])
export const splitItemGroupProps = createSplitProps<ItemGroupProps>(itemGroupProps)

export const optionItemProps = createProps<OptionItemProps>()([
  "checked",
  "closeOnSelect",
  "disabled",
  "onCheckedChange",
  "type",
  "value",
  "valueText",
])

export const splitOptionItemProps = createSplitProps<OptionItemProps>(optionItemProps)
