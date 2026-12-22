import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("qr-code").parts(
  "root",
  "frame",
  "pattern",
  "finder",
  "finderDot",
  "overlay",
  "downloadTrigger",
)

export const parts = anatomy.build()
