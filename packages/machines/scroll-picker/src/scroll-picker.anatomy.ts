import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("scroll-picker").parts(
  "root",
  "label",
  "control",
  "viewport",
  "item",
  "indicator",
  "hiddenInput",
)

export const parts = anatomy.build()
