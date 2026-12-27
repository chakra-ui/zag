import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("numberInput").parts(
  "root",
  "label",
  "input",
  "control",
  "valueText",
  "incrementTrigger",
  "decrementTrigger",
  "scrubber",
  "scrubberCursor",
  "hiddenInput",
)

export const parts = anatomy.build()
