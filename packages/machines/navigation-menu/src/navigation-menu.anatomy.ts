import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("navigation-menu").parts(
  "root",
  "viewportPositioner",
  "viewport",
  "trigger",
  "triggerIndicator",
  "content",
  "list",
  "item",
  "link",
  "indicator",
  "itemIndicator",
  "arrow",
)

export const parts = anatomy.build()
