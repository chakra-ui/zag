import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("signature-pad").parts(
  "root",
  "control",
  "segment",
  "segmentPath",
  "guide",
  "clearTrigger",
  "label",
  "hiddenInput",
)

export const parts = anatomy.build()
