import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { PasswordInputProps } from "./password-input.types"

export const props = createProps<PasswordInputProps>()([
  "defaultVisible",
  "dir",
  "field",
  "id",
  "onVisibilityChange",
  "visible",
  "ids",
  "getRootNode",
  "disabled",
  "invalid",
  "required",
  "readOnly",
  "translations",
  "ignorePasswordManagers",
  "autoComplete",
  "name",
])

export const splitProps = createSplitProps<Partial<PasswordInputProps>>(props)
