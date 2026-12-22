import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("radio-group").parts(
  "root",
  "label",
  "item",
  "itemText",
  "itemControl",
  "hiddenInput",
)

export const parts = anatomy.build()
