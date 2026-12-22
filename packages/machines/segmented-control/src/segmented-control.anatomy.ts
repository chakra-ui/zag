import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("segmented-control").parts(
  "root",
  "label",
  "item",
  "itemText",
  "indicator",
  "hiddenInput",
)

export const parts = anatomy.build()
