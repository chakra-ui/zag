import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { ItemGroupLabelProps, ItemGroupProps, ItemProps, QueryInputProps, TokenProps } from "./query-input.types"

export const props = createProps<QueryInputProps>()([
  "applySuggestion",
  "autoFocus",
  "collection",
  "defaultHighlightedValue",
  "defaultOpen",
  "defaultValue",
  "dir",
  "disabled",
  "field",
  "form",
  "getRootNode",
  "highlightedValue",
  "id",
  "ids",
  "inline",
  "invalid",
  "loading",
  "loopFocus",
  "name",
  "onHighlightChange",
  "onOpenChange",
  "onSubmit",
  "onSuggestionRequest",
  "onSuggestionSelect",
  "onValueChange",
  "open",
  "placeholder",
  "positioning",
  "readOnly",
  "required",
  "showEmpty",
  "tokenize",
  "translations",
  "value",
])
export const splitProps = createSplitProps<Partial<QueryInputProps>>(props)

export const tokenProps = createProps<TokenProps>()(["token"])
export const splitTokenProps = createSplitProps<TokenProps>(tokenProps)

export const itemProps = createProps<ItemProps>()(["item"])
export const splitItemProps = createSplitProps<ItemProps>(itemProps)

export const itemGroupProps = createProps<ItemGroupProps>()(["id"])
export const splitItemGroupProps = createSplitProps<ItemGroupProps>(itemGroupProps)

export const itemGroupLabelProps = createProps<ItemGroupLabelProps>()(["htmlFor"])
export const splitItemGroupLabelProps = createSplitProps<ItemGroupLabelProps>(itemGroupLabelProps)
