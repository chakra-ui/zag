import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("gridlist").parts(
  "root",
  "label",
  "content",
  "itemGroup",
  "itemGroupLabel",
  "item",
  "cell",
  "itemText",
  "itemIndicator",
  "itemCheckbox",
  "empty",
)

export const parts = anatomy.build()
