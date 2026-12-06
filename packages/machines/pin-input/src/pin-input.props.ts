import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { PinInputProps } from "./pin-input.types"

export const props = createProps<PinInputProps>()([
  "autoFocus",
  "autoSubmit",
  "count",
  "defaultValue",
  "dir",
  "disabled",
  "field",
  "form",
  "getRootNode",
  "id",
  "ids",
  "invalid",
  "mask",
  "name",
  "normalizeValue",
  "onValueChange",
  "onValueComplete",
  "onValueInvalid",
  "otp",
  "pattern",
  "readOnly",
  "required",
  "translations",
  "validationType",
  "inputMode",
  "value",
])

export const splitProps = createSplitProps<Partial<PinInputProps>>(props)
