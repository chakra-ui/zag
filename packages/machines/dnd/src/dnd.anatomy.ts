import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("dnd").parts(
  "root",
  "draggable",
  "dropTarget",
  "dropIndicator",
  "dragHandle",
  "dragPreview",
)

export const parts = anatomy.build()
