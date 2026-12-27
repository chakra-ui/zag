import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("cascade-select").parts(
  "root",
  "label",
  "control",
  "trigger",
  "indicator",
  "valueText",
  "clearTrigger",
  "positioner",
  "content",
  "list",
  "item",
  "itemText",
  "itemIndicator",
)

export const parts = anatomy.build()
