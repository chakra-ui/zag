import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("tagsInput").parts(
  "root",
  "label",
  "control",
  "input",
  "clearTrigger",
  "item",
  "itemPreview",
  "itemInput",
  "itemText",
  "itemRemoveTrigger",
  "hiddenInput",
)

export const parts = anatomy.build()
