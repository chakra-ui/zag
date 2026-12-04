import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { SignaturePadProps } from "./signature-pad.types"

export const props = createProps<SignaturePadProps>()([
  "defaultPaths",
  "dir",
  "disabled",
  "drawing",
  "field",
  "getRootNode",
  "id",
  "ids",
  "invalid",
  "name",
  "onDraw",
  "onDrawEnd",
  "paths",
  "readOnly",
  "required",
  "translations",
])

export const splitProps = createSplitProps<Partial<SignaturePadProps>>(props)
