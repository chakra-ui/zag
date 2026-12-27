import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("pagination").parts(
  "root",
  "item",
  "ellipsis",
  "firstTrigger",
  "previousTrigger",
  "nextTrigger",
  "lastTrigger",
)

export const parts = anatomy.build()
