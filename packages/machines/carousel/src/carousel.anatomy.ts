import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("carousel").parts(
  "root",
  "viewport",
  "item",
  "control",
  "nextTrigger",
  "previousTrigger",
  "indicatorGroup",
  "indicator",
  "autoplayTrigger",
  "progressText",
)

export const parts = anatomy.build()
