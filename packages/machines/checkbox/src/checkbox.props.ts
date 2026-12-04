import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { CheckboxProps } from "./checkbox.types"

export const props = createProps<CheckboxProps>()([
  "defaultChecked",
  "checked",
  "dir",
  "disabled",
  "field",
  "form",
  "getRootNode",
  "id",
  "ids",
  "invalid",
  "name",
  "onCheckedChange",
  "readOnly",
  "required",
  "value",
])
export const splitProps = createSplitProps<Partial<CheckboxProps>>(props)
