import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { QrCodeProps } from "./qr-code.types"

export const props = createProps<QrCodeProps>()([
  "ids",
  "defaultValue",
  "value",
  "id",
  "encoding",
  "dir",
  "getRootNode",
  "onValueChange",
  "pixelSize",
  "shape",
  "excavate",
  "finderMode",
])

export const splitProps = createSplitProps<Partial<QrCodeProps>>(props)
