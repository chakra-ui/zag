import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("file-upload").parts(
  "root",
  "dropzone",
  "item",
  "itemRemoveTrigger",
  "itemGroup",
  "itemName",
  "itemPreview",
  "itemPreviewImage",
  "itemSizeText",
  "label",
  "trigger",
  "clearTrigger",
  "hiddenInput",
)

export const parts = anatomy.build()
