import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("date-picker").parts(
  "clearTrigger",
  "content",
  "control",
  "hiddenInput",
  "input",
  "label",
  "monthSelect",
  "nextTrigger",
  "positioner",
  "presetTrigger",
  "previousTrigger",
  "rangeText",
  "root",
  "table",
  "tableBody",
  "tableCell",
  "tableCellTrigger",
  "tableHead",
  "tableHeader",
  "tableRow",
  "trigger",
  "view",
  "viewControl",
  "viewTrigger",
  "yearSelect",
)

export const parts = anatomy.build()
