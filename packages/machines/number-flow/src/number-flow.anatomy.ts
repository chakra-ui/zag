import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("number-flow").parts(
  "root",
  "valueText",
  "digit",
  "digitTrack",
  "digitCell",
  "symbol",
)

export const parts = anatomy.build()
