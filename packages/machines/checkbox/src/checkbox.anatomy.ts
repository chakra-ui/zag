import { createAnatomy } from "@zag-js/anatomy"

export const anatomy = createAnatomy("checkbox").parts("root", "label", "control", "indicator", "hiddenInput")
export const parts = anatomy.build()
