import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("accordion").parts(
  "root",
  "item",
  "itemHeader",
  "itemTrigger",
  "itemContent",
  "itemIndicator",
)
export const parts = anatomy.build()
