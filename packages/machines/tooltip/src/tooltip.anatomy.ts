import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("tooltip").parts(
  "trigger",
  "arrow",
  "arrowTip",
  "positioner",
  "viewport",
  "content",
)
export const parts = anatomy.build()
