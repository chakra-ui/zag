import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("toast").parts(
  "group",
  "root",
  "content",
  "title",
  "description",
  "actionTrigger",
  "closeTrigger",
)

export const parts = anatomy.build()
