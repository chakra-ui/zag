import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { EditableProps } from "./editable.types"

export const props = createProps<EditableProps>()([
  "activationMode",
  "canEdit",
  "defaultEditingValue",
  "dir",
  "disabled",
  "editingValue",
  "finalFocusEl",
  "getRootNode",
  "getValueText",
  "id",
  "ids",
  "onCancel",
  "onCommit",
  "onEditingValueChange",
  "onInteractOutside",
  "validate",
])

export const splitProps = createSplitProps<Partial<EditableProps>>(props)
