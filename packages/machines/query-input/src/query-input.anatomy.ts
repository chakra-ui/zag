import { createAnatomy } from "@zag-js/anatomy"

export const anatomy = createAnatomy("query-input").parts(
  "root",
  "label",
  "control",
  "input",
  "highlight",
  "token",
  "clearTrigger",
  "positioner",
  "content",
  "list",
  "empty",
  "itemGroup",
  "itemGroupLabel",
  "item",
  "itemText",
  "itemDescription",
)

export const parts = anatomy.build()
