import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("slider").parts(
  "root",
  "label",
  "thumb",
  "valueText",
  "track",
  "range",
  "control",
  "markerGroup",
  "marker",
  "draggingIndicator",
  "hiddenInput",
)

export const parts = anatomy.build()
