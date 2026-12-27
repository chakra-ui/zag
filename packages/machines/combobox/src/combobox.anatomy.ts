import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("combobox").parts(
  "empty",
  "root",
  "clearTrigger",
  "content",
  "control",
  "input",
  "item",
  "itemGroup",
  "itemGroupLabel",
  "itemIndicator",
  "itemText",
  "label",
  "list",
  "positioner",
  "separator",
  "trigger",
  "chipGroup",
  "chip",
  "chipRemoveTrigger",
  "hiddenInput",
)
export const parts = anatomy.build()
