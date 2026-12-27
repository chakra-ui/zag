import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("menu").parts(
  "arrow",
  "arrowTip",
  "content",
  "contextTrigger",
  "empty",
  "indicator",
  "input",
  "item",
  "itemGroup",
  "itemGroupLabel",
  "itemIndicator",
  "itemText",
  "list",
  "positioner",
  "separator",
  "trigger",
  "triggerItem",
  "viewport",
)
export const parts = anatomy.build()
