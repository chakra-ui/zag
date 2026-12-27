import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("steps").parts(
  "root",
  "list",
  "item",
  "trigger",
  "indicator",
  "separator",
  "content",
  "nextTrigger",
  "previousTrigger",
  "skipTrigger",
  "progress",
)

export const parts = anatomy.build()
